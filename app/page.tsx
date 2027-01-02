"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Task = {
  id: string;
  title: string;
  done: boolean;
};

type TodoList = {
  id: string;
  name: string;
  tasks: Task[];
};

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) return error.message;

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return fallback;
}

export default function Home() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [authRevision, setAuthRevision] = useState(0);
  const [lists, setLists] = useState<TodoList[]>([]);
  const [isLoadingLists, setIsLoadingLists] = useState(true);
  const [isCreatingList, setIsCreatingList] = useState(false);
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeletingList, setIsDeletingList] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newList, setNewList] = useState("");
  const [newTask, setNewTask] = useState("");
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const authenticated = Boolean(session?.user);
      setIsAuthenticated(authenticated);

      if (!authenticated) {
        setIsLoadingLists(false);
        setLists([]);
        setSelectedId(null);
      } else if (event === "INITIAL_SESSION" || event === "SIGNED_IN") {
        setIsLoadingLists(true);
        setDataError(null);
        setAuthRevision((revision) => revision + 1);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    let active = true;

    async function loadLists() {
      try {
        const supabase = createClient();
        const { data: listRows, error: listsError } = await supabase
          .from("lists")
          .select("id, name")
          .order("created_at", { ascending: true });

        if (listsError) throw listsError;

        const { data: itemRows, error: itemsError } = await supabase
          .from("items")
          .select("id, list_id, body, is_done")
          .order("created_at", { ascending: true });

        if (itemsError) throw itemsError;

        const tasksByList = new Map<string, Task[]>();
        for (const item of itemRows ?? []) {
          const tasks = tasksByList.get(item.list_id) ?? [];
          tasks.push({
            id: item.id,
            title: item.body,
            done: item.is_done,
          });
          tasksByList.set(item.list_id, tasks);
        }

        const loadedLists = (listRows ?? []).map((list) => ({
          id: list.id,
          name: list.name,
          tasks: tasksByList.get(list.id) ?? [],
        }));

        if (!active) return;

        setLists(loadedLists);
        setSelectedId((currentId) =>
          loadedLists.some((list) => list.id === currentId)
            ? currentId
            : (loadedLists[0]?.id ?? null),
        );
      } catch (error) {
        if (active) {
          setDataError(
            getErrorMessage(
              error,
              "Unable to load your lists. Please try again.",
            ),
          );
        }
      } finally {
        if (active) setIsLoadingLists(false);
      }
    }

    void loadLists();

    return () => {
      active = false;
    };
  }, [authRevision, isAuthenticated]);

  const selectedList = lists.find((list) => list.id === selectedId);

  async function addList() {
    const name = newList.trim();
    if (!name || isCreatingList) return;

    setIsCreatingList(true);
    setDataError(null);

    try {
      const { data, error } = await createClient()
        .from("lists")
        .insert({ name })
        .select("id, name")
        .single();

      if (error) throw error;

      const list = { id: data.id, name: data.name, tasks: [] };
      setLists((currentLists) => [...currentLists, list]);
      setSelectedId(list.id);
      setNewList("");
    } catch (error) {
      setDataError(getErrorMessage(error, "Unable to create the list."));
    } finally {
      setIsCreatingList(false);
    }
  }

  async function renameList() {
    if (!selectedList) return;
    const name = window.prompt("Enter the new list name:", selectedList.name);
    if (!name?.trim()) return;

    const updatedName = name.trim();
    setDataError(null);

    try {
      const { error } = await createClient()
        .from("lists")
        .update({ name: updatedName })
        .eq("id", selectedList.id)
        .select("id")
        .single();

      if (error) throw error;

      setLists((currentLists) =>
        currentLists.map((list) =>
          list.id === selectedList.id ? { ...list, name: updatedName } : list,
        ),
      );
    } catch (error) {
      setDataError(getErrorMessage(error, "Unable to rename the list."));
    }
  }

  async function deleteList() {
    if (!selectedList || isDeletingList) return;

    const listId = selectedList.id;
    setIsDeletingList(true);
    setDataError(null);
    try {
      const { error } = await createClient()
        .from("lists")
        .delete()
        .eq("id", listId)
        .select("id")
        .single();

      if (error) throw error;

      const remaining = lists.filter((list) => list.id !== listId);
      setLists(remaining);
      setSelectedId(remaining[0]?.id ?? null);
      setIsConfirmingDelete(false);
    } catch (error) {
      setDataError(getErrorMessage(error, "Unable to delete the list."));
      setIsConfirmingDelete(false);
    } finally {
      setIsDeletingList(false);
    }
  }

  async function addTask() {
    const title = newTask.trim();
    if (!title || !selectedList || isCreatingTask) return;

    setIsCreatingTask(true);
    setDataError(null);

    try {
      const { data, error } = await createClient()
        .from("items")
        .insert({ list_id: selectedList.id, body: title })
        .select("id, list_id, body, is_done")
        .single();

      if (error) throw error;

      setLists((currentLists) =>
        currentLists.map((list) =>
          list.id === data.list_id
            ? {
                ...list,
                tasks: [
                  ...list.tasks,
                  { id: data.id, title: data.body, done: data.is_done },
                ],
              }
            : list,
        ),
      );
      setNewTask("");
    } catch (error) {
      setDataError(getErrorMessage(error, "Unable to add the task."));
    } finally {
      setIsCreatingTask(false);
    }
  }

  async function toggleTask(taskId: string) {
    const task = selectedList?.tasks.find(
      (currentTask) => currentTask.id === taskId,
    );
    if (!task) return;

    const isDone = !task.done;
    setDataError(null);

    try {
      const { error } = await createClient()
        .from("items")
        .update({ is_done: isDone })
        .eq("id", taskId)
        .select("id")
        .single();

      if (error) throw error;

      setLists((currentLists) =>
        currentLists.map((list) =>
          list.id === selectedId
            ? {
                ...list,
                tasks: list.tasks.map((currentTask) =>
                  currentTask.id === taskId
                    ? { ...currentTask, done: isDone }
                    : currentTask,
                ),
              }
            : list,
        ),
      );
    } catch (error) {
      setDataError(getErrorMessage(error, "Unable to update the task."));
    }
  }

  async function deleteTask(taskId: string) {
    setDataError(null);

    try {
      const { error } = await createClient()
        .from("items")
        .delete()
        .eq("id", taskId)
        .select("id")
        .single();

      if (error) throw error;

      setLists((currentLists) =>
        currentLists.map((list) =>
          list.id === selectedId
            ? {
                ...list,
                tasks: list.tasks.filter((task) => task.id !== taskId),
              }
            : list,
        ),
      );
    } catch (error) {
      setDataError(getErrorMessage(error, "Unable to delete the task."));
    }
  }

  async function saveTask(taskId: string) {
    const title = editText.trim();
    if (!title) return;

    setDataError(null);
    try {
      const { error } = await createClient()
        .from("items")
        .update({ body: title })
        .eq("id", taskId)
        .select("id")
        .single();

      if (error) throw error;

      setLists((currentLists) =>
        currentLists.map((list) =>
          list.id === selectedId
            ? {
                ...list,
                tasks: list.tasks.map((task) =>
                  task.id === taskId ? { ...task, title } : task,
                ),
              }
            : list,
        ),
      );
      setEditingTask(null);
    } catch (error) {
      setDataError(getErrorMessage(error, "Unable to save the task."));
    }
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
        error instanceof Error
          ? error.message
          : "Unable to log out. Please try again.",
      );
    }
  }

  const openCount =
    selectedList?.tasks.filter((task) => !task.done).length ?? 0;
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
            {isLoadingLists ? (
              <p className="text-sm text-slate-500">Loading lists...</p>
            ) : (
              lists.map((list) => (
                <button
                  key={list.id}
                  data-testid="list-row"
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
              ))
            )}
          </div>

          <div className="mt-5 border-t pt-5">
            <label className="block text-sm font-semibold mb-2">
              Create a list
            </label>
            <input
              value={newList}
              maxLength={100}
              disabled={isLoadingLists || isCreatingList}
              onChange={(event) => setNewList(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && void addList()}
              placeholder="List name"
              className="w-full border rounded-lg px-3 py-2 text-sm mb-2"
            />
            <button
              onClick={() => void addList()}
              disabled={isLoadingLists || isCreatingList || !newList.trim()}
              className="w-full bg-slate-900 text-white rounded-lg py-2 text-sm hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCreatingList ? "Creating..." : "+ Create List"}
            </button>
          </div>
        </aside>

        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-7">
          {dataError && (
            <p
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {dataError}
            </p>
          )}

          {isLoadingLists ? (
            <p className="py-16 text-center text-slate-500">
              Loading your lists...
            </p>
          ) : selectedList ? (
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
                  <button
                    data-testid="rename-list"
                    onClick={renameList}
                    className="border rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
                  >
                    Rename
                  </button>
                  <button
                    data-testid="delete-list"
                    onClick={() => setIsConfirmingDelete(true)}
                    className="border border-red-200 text-red-600 rounded-lg px-3 py-2 text-sm hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void addTask();
                }}
                className="flex flex-col sm:flex-row gap-2 mb-6"
              >
                <input
                  value={newTask}
                  maxLength={500}
                  onChange={(event) => setNewTask(event.target.value)}
                  placeholder="What do you need to do?"
                  className="flex-1 border rounded-lg px-4 py-3"
                />
                <button
                  type="submit"
                  disabled={isCreatingTask || !newTask.trim()}
                  className="bg-blue-600 text-white rounded-lg px-6 py-3 font-medium hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCreatingTask ? "Adding..." : "Add Task"}
                </button>
              </form>

              <div className="space-y-3">
                {selectedList.tasks.length === 0 ? (
                  <p className="text-center text-slate-500 py-10">
                    No tasks yet. Add your first task above.
                  </p>
                ) : (
                  selectedList.tasks.map((task) => (
                    <div
                      key={task.id}
                      data-testid="item-row"
                      className="border rounded-xl p-3 flex items-center gap-3"
                    >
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
                              onChange={(event) =>
                                setEditText(event.target.value)
                              }
                              className="flex-1 min-w-0 border rounded px-2 py-1"
                            />
                            <button className="text-blue-600 text-sm font-semibold">
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingTask(null)}
                              className="text-slate-500 text-sm"
                            >
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <span
                            className={
                              task.done
                                ? "line-through text-slate-400"
                                : "text-slate-800"
                            }
                          >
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
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="text-sm text-red-600 hover:underline"
                          >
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
              <p className="text-slate-500">
                Create a new list to get started.
              </p>
            </div>
          )}
        </section>
      </div>

      {isConfirmingDelete && selectedList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-list-title"
            aria-describedby="delete-list-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 id="delete-list-title" className="text-lg font-bold">
              Delete list?
            </h2>
            <p id="delete-list-description" className="mt-2 text-slate-600">
              Delete &quot;{selectedList.name}&quot; and all its tasks? This
              action can&apos;t be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsConfirmingDelete(false)}
                disabled={isDeletingList}
                className="rounded-lg border px-4 py-2 text-sm hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void deleteList()}
                disabled={isDeletingList}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
              >
                {isDeletingList ? "Deleting..." : "Delete list"}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="text-center text-xs text-slate-500 pb-6 px-4">
        Team Avianta · To-Do List Web App
      </footer>
    </main>
  );
}
