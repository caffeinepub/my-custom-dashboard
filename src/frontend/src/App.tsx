import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  CheckCircle2,
  Loader2,
  Plus,
  Settings2,
  Target,
  Trash2,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  useAddTask,
  useDeleteTask,
  useProfile,
  useSetProfile,
  useTasks,
} from "./hooks/useQueries";

const queryClient = new QueryClient();

const THEME_PRESETS = [
  { label: "Emerald", hex: "#2FA765", oklch: "0.60 0.148 155" },
  { label: "Sky", hex: "#38BDF8", oklch: "0.72 0.12 210" },
  { label: "Violet", hex: "#A78BFA", oklch: "0.68 0.16 290" },
  { label: "Amber", hex: "#FBBF24", oklch: "0.80 0.16 85" },
  { label: "Rose", hex: "#FB7185", oklch: "0.68 0.18 15" },
  { label: "Cyan", hex: "#2DD4BF", oklch: "0.75 0.13 185" },
];

const BOKEH_DOTS = [
  { id: "b1", w: 320, h: 320, top: "5%", left: "8%", color: "#2FA765", dur: 8 },
  {
    id: "b2",
    w: 200,
    h: 200,
    top: "60%",
    left: "2%",
    color: "#14B8A6",
    dur: 12,
  },
  {
    id: "b3",
    w: 260,
    h: 260,
    top: "20%",
    left: "80%",
    color: "#2FA765",
    dur: 10,
  },
  {
    id: "b4",
    w: 180,
    h: 180,
    top: "70%",
    left: "75%",
    color: "#38BDF8",
    dur: 9,
  },
  {
    id: "b5",
    w: 150,
    h: 150,
    top: "45%",
    left: "50%",
    color: "#2FA765",
    dur: 14,
  },
];

function hexToOklch(hex: string): string {
  const preset = THEME_PRESETS.find(
    (p) => p.hex.toLowerCase() === hex.toLowerCase(),
  );
  return preset ? preset.oklch : "0.60 0.148 155";
}

function BokehBackground() {
  return (
    <div className="bokeh-bg">
      {BOKEH_DOTS.map((d) => (
        <div
          key={d.id}
          className="bokeh-dot"
          style={{
            width: d.w,
            height: d.h,
            top: d.top,
            left: d.left,
            background: d.color,
            animationDuration: `${d.dur}s`,
          }}
        />
      ))}
    </div>
  );
}

function Dashboard() {
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: tasks = [], isLoading: tasksLoading } = useTasks();
  const setProfileMutation = useSetProfile();
  const addTaskMutation = useAddTask();
  const deleteTaskMutation = useDeleteTask();

  const [taskInput, setTaskInput] = useState("");
  const [localCompleted, setLocalCompleted] = useState<Set<string>>(new Set());
  const [nameInput, setNameInput] = useState("");
  const [selectedColor, setSelectedColor] = useState("#2FA765");
  const [nameSaved, setNameSaved] = useState(false);
  const taskInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      setNameInput(profile.displayName || "");
      const color = profile.themeColor || "#2FA765";
      setSelectedColor(color);
      document.documentElement.style.setProperty(
        "--theme-accent",
        hexToOklch(color),
      );
      document.documentElement.style.setProperty(
        "--primary",
        hexToOklch(color),
      );
    }
  }, [profile]);

  const displayName = profile?.displayName || "";
  const greeting = displayName
    ? `Welcome back, ${displayName}!`
    : "Welcome back!";

  const handleAddTask = async () => {
    const desc = taskInput.trim();
    if (!desc) return;
    try {
      await addTaskMutation.mutateAsync(desc);
      setTaskInput("");
      taskInputRef.current?.focus();
      toast.success("Goal added!");
    } catch {
      toast.error("Failed to add goal");
    }
  };

  const handleDeleteTask = async (desc: string) => {
    try {
      await deleteTaskMutation.mutateAsync(desc);
      setLocalCompleted((prev) => {
        const next = new Set(prev);
        next.delete(desc);
        return next;
      });
      toast.success("Goal removed");
    } catch {
      toast.error("Failed to remove goal");
    }
  };

  const handleToggleComplete = (desc: string) => {
    setLocalCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(desc)) next.delete(desc);
      else next.add(desc);
      return next;
    });
  };

  const handleSaveProfile = async () => {
    try {
      await setProfileMutation.mutateAsync({
        displayName: nameInput.trim(),
        themeColor: selectedColor,
      });
      document.documentElement.style.setProperty(
        "--theme-accent",
        hexToOklch(selectedColor),
      );
      document.documentElement.style.setProperty(
        "--primary",
        hexToOklch(selectedColor),
      );
      setNameSaved(true);
      setTimeout(() => setNameSaved(false), 2000);
      toast.success("Settings saved!");
    } catch {
      toast.error("Failed to save settings");
    }
  };

  const handleColorSelect = (hex: string) => {
    setSelectedColor(hex);
    document.documentElement.style.setProperty(
      "--theme-accent",
      hexToOklch(hex),
    );
    document.documentElement.style.setProperty("--primary", hexToOklch(hex));
  };

  return (
    <div className="relative min-h-dvh flex flex-col">
      <BokehBackground />

      <div className="relative z-10 flex flex-col min-h-dvh">
        {/* Navbar */}
        <header className="glass-card mx-4 mt-4 md:mx-8 md:mt-6 px-6 py-3 flex items-center justify-between shadow-glass">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg theme-bg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-foreground tracking-tight">
              MyDash
            </span>
          </div>
          <nav className="hidden md:flex gap-6 text-sm text-muted-foreground">
            <button
              data-ocid="nav.dashboard.link"
              type="button"
              className="text-foreground font-medium theme-text"
            >
              Dashboard
            </button>
            <button
              data-ocid="nav.goals.link"
              type="button"
              className="hover:text-foreground transition-colors"
            >
              Goals
            </button>
            <button
              data-ocid="nav.settings.link"
              type="button"
              className="hover:text-foreground transition-colors"
            >
              Settings
            </button>
          </nav>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full theme-bg/20 border theme-border flex items-center justify-center text-xs font-bold theme-text">
              {displayName ? displayName.charAt(0).toUpperCase() : "U"}
            </div>
            <span className="hidden sm:block text-sm font-medium text-muted-foreground">
              {displayName || "User"}
            </span>
          </div>
        </header>

        {/* Hero greeting */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-center mt-10 mb-8 px-4"
        >
          {profileLoading ? (
            <div
              className="flex justify-center"
              data-ocid="greeting.loading_state"
            >
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">
                {greeting}{" "}
                <span className="theme-text">Let&apos;s conquer the day.</span>
              </h1>
              <p className="mt-2 text-muted-foreground text-sm">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </>
          )}
        </motion.div>

        {/* Main content grid */}
        <main className="flex-1 px-4 md:px-8 pb-8">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Tasks card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="glass-card shadow-glass p-6"
            >
              <div className="flex items-center gap-2 mb-5">
                <Target className="w-5 h-5 theme-text" />
                <h2 className="text-base font-semibold text-foreground">
                  My Goals
                </h2>
                <span className="ml-auto text-xs text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">
                  {
                    tasks.filter((t) => localCompleted.has(t.description))
                      .length
                  }
                  /{tasks.length}
                </span>
              </div>

              <div className="flex gap-2 mb-5">
                <Input
                  ref={taskInputRef}
                  data-ocid="todo.input"
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
                  placeholder="Add a new goal..."
                  className="bg-white/5 border-white/10 text-foreground placeholder:text-muted-foreground focus:border-primary/50 rounded-lg"
                />
                <Button
                  data-ocid="todo.add_button"
                  onClick={handleAddTask}
                  disabled={addTaskMutation.isPending || !taskInput.trim()}
                  className="theme-bg hover:opacity-90 text-white rounded-full px-4 shrink-0"
                >
                  {addTaskMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </Button>
              </div>

              {tasksLoading ? (
                <div className="space-y-3" data-ocid="todo.loading_state">
                  {["s1", "s2", "s3"].map((sk) => (
                    <div
                      key={sk}
                      className="h-10 bg-white/5 rounded-lg animate-pulse"
                    />
                  ))}
                </div>
              ) : tasks.length === 0 ? (
                <div data-ocid="todo.empty_state" className="text-center py-10">
                  <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-white/20" />
                  <p className="text-muted-foreground text-sm">
                    No goals yet. Add one above!
                  </p>
                </div>
              ) : (
                <ul className="space-y-2">
                  <AnimatePresence>
                    {tasks.map((task, i) => {
                      const done = localCompleted.has(task.description);
                      return (
                        <motion.li
                          key={task.description}
                          data-ocid={`todo.item.${i + 1}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ duration: 0.2, delay: i * 0.04 }}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/5 hover:bg-white/8 group transition-colors"
                        >
                          <Checkbox
                            data-ocid={`todo.checkbox.${i + 1}`}
                            checked={done}
                            onCheckedChange={() =>
                              handleToggleComplete(task.description)
                            }
                            className="border-white/20 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                          />
                          <span
                            className={`flex-1 text-sm transition-all ${
                              done
                                ? "line-through text-muted-foreground"
                                : "text-foreground"
                            }`}
                          >
                            {task.description}
                          </span>
                          <button
                            type="button"
                            data-ocid={`todo.delete_button.${i + 1}`}
                            onClick={() => handleDeleteTask(task.description)}
                            disabled={deleteTaskMutation.isPending}
                            className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                            aria-label="Delete goal"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </motion.div>

            {/* Settings card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="glass-card shadow-glass p-6"
            >
              <div className="flex items-center gap-2 mb-5">
                <Settings2 className="w-5 h-5 theme-text" />
                <h2 className="text-base font-semibold text-foreground">
                  App Settings
                </h2>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Display Name
                  </p>
                  <Input
                    data-ocid="settings.input"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSaveProfile()}
                    placeholder="Your name..."
                    className="bg-white/5 border-white/10 text-foreground placeholder:text-muted-foreground focus:border-primary/50 rounded-lg"
                  />
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Accent Color
                  </p>
                  <div className="grid grid-cols-6 gap-2">
                    {THEME_PRESETS.map((preset) => (
                      <button
                        key={preset.hex}
                        type="button"
                        data-ocid={`settings.${preset.label.toLowerCase()}.toggle`}
                        onClick={() => handleColorSelect(preset.hex)}
                        title={preset.label}
                        className={`w-full aspect-square rounded-full border-2 transition-all hover:scale-110 ${
                          selectedColor === preset.hex
                            ? "border-white scale-110 shadow-lg"
                            : "border-transparent"
                        }`}
                        style={{ backgroundColor: preset.hex }}
                        aria-label={preset.label}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Current:{" "}
                    <span
                      className="font-medium"
                      style={{ color: selectedColor }}
                    >
                      {THEME_PRESETS.find((p) => p.hex === selectedColor)
                        ?.label ?? selectedColor}
                    </span>
                  </p>
                </div>

                <Button
                  data-ocid="settings.save_button"
                  onClick={handleSaveProfile}
                  disabled={setProfileMutation.isPending}
                  className="w-full theme-bg hover:opacity-90 text-white rounded-full font-semibold"
                >
                  {setProfileMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Saving...
                    </>
                  ) : nameSaved ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Saved!
                    </>
                  ) : (
                    "Save Settings"
                  )}
                </Button>

                {setProfileMutation.isError && (
                  <p
                    data-ocid="settings.error_state"
                    className="text-xs text-destructive text-center"
                  >
                    Failed to save. Please try again.
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        </main>

        <footer className="text-center text-xs text-muted-foreground py-4 px-4">
          &copy; {new Date().getFullYear()}. Built with &hearts; using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors underline underline-offset-2"
          >
            caffeine.ai
          </a>
        </footer>
      </div>

      <Toaster position="top-right" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Dashboard />
    </QueryClientProvider>
  );
}
