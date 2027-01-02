"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Task = {
  id: number;
  title: string;
  done: boolean;
};

type TodoList = {
  id: number;
  name: string;
  tasks: Task[];
};

export default function Home() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [lists, setLists] = useState<TodoList[]>([
    {
      id: 1,
      name: "My First List",
      tasks: [
        { id: 1, title: "Welcome to Team Avianta To-Do", done: true },
        { id: 2, title: "Add your first task", done: false },
        { id: 3, title: "Explore the application", done: false },
      ],
    },
  ]);

  const [selectedId, setSelectedId] = useState(1);
  const [newList, setNewList] = useState("");
  const [newTask, setNewTask] = useState("");
  const [editingTask, setEditingTask] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(Boolean(session?.user));
    });

    return () => subscription.unsubscribe();
  }, []);

  const selectedList = lists.find((list) => list.id === selectedId);

  function addList() {
    const name = newList.trim();
    if (!name) return;
    const list = { id: Date.now(), name, tasks: [] };
    setLists([...lists, list]);
    setSelectedId(list.id);
    setNewList("");
  }

  function renameList() {
    if (!selectedList) return;
    const name = window.prompt("Enter the new list name:", selectedList.name);
    if (!name?.trim()) return;
    setLists(lists.map((list) =>
      list.id === selectedId ? { ...list, name: name.trim() } : list
    ));
  }

  function deleteList() {
    if (!selectedList) return;
    if (!window.confirm(`Delete "${selectedList.name}" and all its tasks?`)) return;
    const remaining = lists.filter((list) => list.id !== selectedId);
    setLists(remaining);
    setSelectedId(remaining[0]?.id ?? 0);
  }

  function addTask() {
    const title = newTask.trim();
    if (!title || !selectedList) return;
    setLists(lists.map((list) =>
      list.id === selectedId
        ? { ...list, tasks: [...list.tasks, { id: Date.now(), title, done: false }] }
        : list
    ));
    setNewTask("");
  }

  function toggleTask(taskId: number) {
    setLists(lists.map((list) =>
      list.id === selectedId
        ? {
            ...list,
            tasks: list.tasks.map((task) =>
              task.id === taskId ? { ...task, done: !task.done } : task
            ),
          }
        : list
    ));
  }

  function deleteTask(taskId: number) {
    setLists(lists.map((list) =>
      list.id === selectedId
        ? { ...list, tasks: list.tasks.filter((task) => task.id !== taskId) }
        : list
    ));
  }

  function saveTask(taskId: number) {
    if (!editText.trim()) return;
    setLists(lists.map((list) =>
      list.id === selectedId
        ? {
            ...list,
            tasks: list.tasks.map((task) =>
              task.id === taskId ? { ...task, title: editText.trim() } : task
            ),
          }
        : list
    ));
    setEditingTask(null);
  }

  async function handleLogout() {
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        window.alert(error.message);
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "Unable to log out. Please try again.",
      );
    }
  }

  const openCount = selectedList?.tasks.filter((task) => !task.done).length ?? 0;
  const doneCount = selectedList?.tasks.filter((task) => task.done).length ?? 0;

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-slate-950 text-white px-6 py-5 shadow">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Team Avianta</h1>
            <p className="text-sm text-slate-300">To-Do List Workspace</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium">
              Warmup Project
            </span>
            {isAuthenticated === false && (
              <>
                <Link
                  href="/login"
                  className="rounded-lg border border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  className="rounded-lg border border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
                >
                  Sign Up
                </Link>
              </>
            )}
            {isAuthenticated === true && (
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-slate-800 border border-slate-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-700"
              >
                Log Out
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-5 md:p-8 grid gap-6 md:grid-cols-[260px_1fr]">
        <aside className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
          <h2 className="font-bold text-lg mb-4">My Lists</h2>

          <div className="space-y-2">
            {lists.map((list) => (
              <button
                key={list.id}
                onClick={() => setSelectedId(list.id)}
                className={`w-full text-left rounded-lg px-3 py-3 text-sm flex justify-between gap-2 ${
                  selectedId === list.id
                    ? "bg-blue-600 text-white"
                    : "bg-slate-50 hover:bg-slate-100"
                }`}
              >
                <span className="truncate">{list.name}</span>
                <span>{list.tasks.filter((task) => !task.done).length}</span>
              </button>
            ))}
          </div>

          <div className="mt-5 border-t pt-5">
            <label className="block text-sm font-semibold mb-2">Create a list</label>
            <input
              value={newList}
              onChange={(event) => setNewList(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && addList()}
              placeholder="List name"
              className="w-full border rounded-lg px-3 py-2 text-sm mb-2"
            />
            <button onClick={addList} className="w-full bg-slate-900 text-white rounded-lg py-2 text-sm hover:bg-slate-700">
              + Create List
            </button>
          </div>
        </aside>

        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-7">
          {selectedList ? (
            <>
              <div className="flex flex-wrap justify-between items-start gap-3 mb-6">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Selected list</p>
                  <h2 className="text-2xl font-bold">{selectedList.name}</h2>
                  <p className="text-sm text-slate-500 mt-1">
                    {openCount} open · {doneCount} completed
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={renameList} className="border rounded-lg px-3 py-2 text-sm hover:bg-slate-50">
                    Rename
                  </button>
                  <button onClick={deleteList} className="border border-red-200 text-red-600 rounded-lg px-3 py-2 text-sm hover:bg-red-50">
                    Delete
                  </button>
                </div>
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  addTask();
                }}
                className="flex flex-col sm:flex-row gap-2 mb-6"
              >
                <input
                  value={newTask}
                  onChange={(event) => setNewTask(event.target.value)}
                  placeholder="What do you need to do?"
                  className="flex-1 border rounded-lg px-4 py-3"
                />
                <button type="submit" className="bg-blue-600 text-white rounded-lg px-6 py-3 font-medium hover:bg-blue-700">
                  Add Task
                </button>
              </form>

              <div className="space-y-3">
                {selectedList.tasks.length === 0 ? (
                  <p className="text-center text-slate-500 py-10">
                    No tasks yet. Add your first task above.
                  </p>
                ) : (
                  selectedList.tasks.map((task) => (
                    <div key={task.id} className="border rounded-xl p-3 flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(task.id)}
                        className="w-5 h-5 accent-blue-600"
                        aria-label={`Mark ${task.title} as ${task.done ? "open" : "done"}`}
                      />

                      <div className="flex-1 min-w-0">
                        {editingTask === task.id ? (
                          <form
                            onSubmit={(event) => {
                              event.preventDefault();
                              saveTask(task.id);
                            }}
                            className="flex gap-2"
                          >
                            <input
                              autoFocus
                              value={editText}
                              onChange={(event) => setEditText(event.target.value)}
                              className="flex-1 min-w-0 border rounded px-2 py-1"
                            />
                            <button className="text-blue-600 text-sm font-semibold">Save</button>
                            <button type="button" onClick={() => setEditingTask(null)} className="text-slate-500 text-sm">
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <span className={task.done ? "line-through text-slate-400" : "text-slate-800"}>
                            {task.title}
                          </span>
                        )}
                      </div>

                      {editingTask !== task.id && (
                        <>
                          <button
                            onClick={() => {
                              setEditingTask(task.id);
                              setEditText(task.title);
                            }}
                            className="text-sm text-blue-600 hover:underline"
                          >
                            Edit
                          </button>
                          <button onClick={() => deleteTask(task.id)} className="text-sm text-red-600 hover:underline">
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-16">
              <h2 className="text-xl font-bold mb-2">No lists available</h2>
              <p className="text-slate-500">Create a new list to get started.</p>
            </div>
          )}
        </section>
      </div>

      <footer className="text-center text-xs text-slate-500 pb-6 px-4">
        Team Avianta · To-Do List Web App
      </footer>
    </main>
  );
}
