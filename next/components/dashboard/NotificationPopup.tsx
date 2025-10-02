"use client";

import {
  Settings2,
  Bell,
  ArrowUpRightFromSquare,
  Trash2,
  GanttChart,
} from "lucide-react";
import { FC, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { signIn, useSession } from "next-auth/react";
import PopupModal from "@/components/designs/PopupModal";
import { AppDispatch, RootState } from "@/redux/store";
import {
  addGeneralNotification,
  clearAllNotifications,
  removeGeneralNotification,
  removeOneNotification,
  removeSystemNotification,
  removeSystemNotifications,
} from "@/redux/slices/NotificationsSlice";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";
import { useUpdateUser } from "@/hooks/useUpdateUser";

interface NotificationPopupProps {
  closePopup: () => void;
  handleCancelChanges: () => void;
}

const NotificationPopup: FC<NotificationPopupProps> = ({
  handleCancelChanges,
  closePopup,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { system, general } = useSelector(
    (state: RootState) => state.notifications
  );
  const { user } = useSelector((state: RootState) => state.user);
  const { t } = useTranslation("Notifications"); // Translation namespace

  const [isConfirming, setIsConfirming] = useState<string>("");
  const [password, setPassword] = useState("");
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [openLinks, setOpenLinks] = useState<string>("");

  const { saveUserChanges } = useUpdateUser();

  const handleComfirm = async () => {
    setIsSaving(true);
    if (!user) return;

    try {
      const { error } = await saveUserChanges({
        preferredTheme: user.preferredTheme,
        preferredColorScheme: user.preferredColorScheme,
        preferredSidebarBg: user.preferredSidebarBg,
        language: user.language,
        password,
      });

      if (error) {
        setError(error);
      } else {
        dispatch(removeSystemNotifications());
        setIsConfirming("");
        setSaved(true);
      }
    } catch {
      setError(t("saveError"));
    } finally {
      setIsSaving(false);
    }
  };

  const simulateNotification = () => {
    dispatch(
      addGeneralNotification({
        title: t("testTitle"),
        message: t("testMessage", { time: new Date().toLocaleTimeString() }),
      })
    );
  };

  useEffect(() => {
    if (saved) setTimeout(() => setSaved(false), 2000);
  }, [saved]);

  return (
    <>
      <p className="body-1 font-semibold mb-4 px-3">{t("title")}</p>
      <div className="w-full flex-1 mb-4 overflow-y-auto scroll-design px-2">
        {/* System Notifications */}
        <span className="text-xs text-zinc-700 dark:text-zinc-300 w-full border-b dark:border-zinc-300 border-zinc-700">
          {t("systemNotifications")}
        </span>

        {system.length === 0 ? (
          <p className="w-full py-2 text-sm text-center">
            {t("noSystemNotifications")}
          </p>
        ) : (
          system.map((item) => (
            <div
              key={item._id}
              className={`w-full ${
                openLinks === item._id
                  ? "border border-zinc-300 dark:border-white/40 rounded"
                  : ""
              } hover:bg-zinc-200 dark:hover:bg-white/20 rounded relative overflow-hidden`}
              onClick={() => setOpenLinks(item._id || "")}
            >
              <div className="w-full flex items-start justify-between gap-2 cursor-pointer py-2 px-2 rounded">
                <Settings2
                  size={20}
                  className="bg-zinc-300 dark:bg-white/30 rounded-full p-0.5 mt-0.5"
                />
                <div className="flex-1 w-full relative overflow-hidden">
                  {item.title && (
                    <p className="font-semibold truncate overflow-hidden">
                      {item.title}
                    </p>
                  )}
                  <p
                    className={`truncate-two-lines leading-tight ${
                      item.title ? "italic text-sm" : ""
                    }`}
                  >
                    {item.message}
                  </p>
                </div>
              </div>

              {openLinks === item._id && (
                <div className="w-full px-2 py-1 bg-zinc-300 dark:bg-white/5 rounded-sm flex gap-2 justify-end">
                  {item.href && (
                    <Link href={item.href}>
                      <button
                        className="py-1 px-2 rounded bg-primary dark:bg-zinc-400 flex-center gap-1 text-white"
                        onClick={() => setOpenLinks("")}
                      >
                        <ArrowUpRightFromSquare /> {t("open")}
                      </button>
                    </Link>
                  )}

                  {item.tag === "theme" ? (
                    <>
                      <button
                        onClick={() => setIsConfirming(item._id || "")}
                        className="px-3 py-1.5 rounded text-sm bg-secondary dark:bg-primary hover:scale-105 duration-300 transition"
                      >
                        {t("confirm")}
                      </button>
                      <button
                        className="py-1 px-2 rounded bg-red-600 dark:bg-red-400 flex-center text-white gap-1"
                        onClick={() => {
                          dispatch(removeSystemNotification(item._id || ""));
                          handleCancelChanges();
                          setOpenLinks("");
                        }}
                      >
                        {t("cancel")}
                      </button>
                    </>
                  ) : (
                    <button
                      className="py-1 px-2 rounded bg-red-600 dark:bg-red-400 flex-center text-white gap-1"
                      onClick={() => {
                        dispatch(removeSystemNotification(item._id || ""));
                        setOpenLinks("");
                      }}
                    >
                      <Trash2 size={12} /> {t("remove")}
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}

        {/* Other Notifications */}
        <span className="text-xs text-zinc-700 dark:text-zinc-300 w-full border-b dark:border-zinc-300 border-zinc-700 my-2">
          {t("otherNotifications")}
        </span>

        {general.length === 0 ? (
          <p className="w-full py-2 text-sm text-center">
            {t("noNotifications")}
          </p>
        ) : (
          <ul className="text-sm space-y-2 mt-2">
            {general.map((note) => (
              <li
                key={note._id || note.message}
                className={`bg-white/80 dark:bg-white/5 rounded ${
                  openLinks === note._id
                    ? "border border-zinc-300 dark:border-white/40"
                    : ""
                } hover:bg-zinc-200 dark:hover:bg-white/20 rounded relative overflow-hidden`}
                onClick={() => setOpenLinks(note._id || "")}
              >
                <div className="w-full flex items-center justify-between gap-2 cursor-pointer px-2 py-1">
                  <div className="flex-0 flex items-start gap-2 relative overflow-hidden w-full">
                    <div className="flex-0">
                      <Bell
                        size={18}
                        className="bg-zinc-300 dark:bg-white/30 rounded-full p-0.5 mt-0.5"
                      />
                    </div>
                    <div className="flex-1 w-full relative overflow-hidden">
                      {note.title && (
                        <p className="font-semibold truncate overflow-hidden">
                          {note.title}
                        </p>
                      )}
                      <p
                        className={`truncate-two-lines leading-tight ${
                          note.title ? "italic text-sm" : ""
                        }`}
                      >
                        {note.message}
                      </p>
                    </div>
                  </div>
                </div>
                {!note.removed && openLinks === note._id && (
                  <div className="w-full px-2 py-1 bg-zinc-300 dark:bg-white/5 rounded-sm flex gap-2 justify-end">
                    {note.href && (
                      <Link href={note.href}>
                        <button
                          className="py-1 px-2 rounded bg-primary dark:bg-zinc-400 flex-center gap-1 text-white"
                          onClick={() => setOpenLinks("")}
                        >
                          <ArrowUpRightFromSquare /> {t("open")}
                        </button>
                      </Link>
                    )}
                    <button
                      className="py-1 px-2 rounded bg-red-600 dark:bg-red-400 flex-center text-white gap-1"
                      onClick={() => {
                        dispatch(removeOneNotification(note._id || ""));
                        dispatch(removeGeneralNotification(note._id || ""));
                        setOpenLinks("");
                      }}
                    >
                      <Trash2 size={12} /> {t("remove")}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {/* <div className="w-full mt-4 flex justify-center">
          <button
            onClick={simulateNotification}
            className="px-3 py-1.5 rounded text-sm bg-sky-500 text-white hover:bg-sky-600 transition"
          >
            {t("addNotification")}
          </button>
        </div> */}

        <div className="w-full flex flex-row-reverse justify-between items-center pb-6 px-4 mt-8">
          {(system.length > 0 || general.length > 0) && (
            <button
              className="text-[12px] flex items-center font-normal cursor-pointer bg-zinc-300 dark:bg-white/20 py-1 px-3 rounded-full"
              onClick={() => {
                dispatch(removeOneNotification(""));
                dispatch(removeSystemNotifications());
                dispatch(clearAllNotifications());
                closePopup();
              }}
            >
              {t("clearAll")} <GanttChart size={16} />
            </button>
          )}
          <button
            className="text-[12px] flex items-center font-normal cursor-pointer bg-zinc-300 dark:bg-white/20 py-1 px-3 rounded-full"
            onClick={() => {
              dispatch(clearAllNotifications());
              closePopup();
            }}
          >
            {t("notificationSettings")}
          </button>
        </div>
      </div>

      {/* Confirm Modal */}
      <PopupModal
        visible={isConfirming !== ""}
        onClose={() => setIsConfirming("")}
      >
        <p className="relative body-2 mt-4">{t("confirmPasswordPrompt")}</p>
        {error && (
          <p className="relative text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <div>
          <label className="block text-sm mb-1 font-medium">
            {t("password")} :
          </label>
          <input
            type="password"
            placeholder={t("passwordPlaceholder")}
            className="w-full dark:bg-opacityPrimary border p-2 rounded"
            value={password}
            onChange={(e) => {
              if (error !== "") setError("");
              setPassword(e.target.value);
            }}
            onKeyDown={(e) => e.key === "Enter" && handleComfirm()}
            required
          />
        </div>
        <div className="w-full flex justify-end px-2 my-3">
          <button
            onClick={handleComfirm}
            className="px-3 py-1.5 rounded text-sm bg-primary text-white hover:scale-105 duration-300 transition"
          >
            {!isSaving ? t("confirm") : t("waiting")}
          </button>
        </div>
      </PopupModal>
    </>
  );
};

export default NotificationPopup;
