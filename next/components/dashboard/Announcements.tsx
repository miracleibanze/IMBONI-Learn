"use client";

import PopupModal from "@/components/designs/PopupModal";
import { LineSkeleton } from "@/components/designs/Skeletons";
import { Clock10, EyeIcon, PlusIcon, User2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  fetchAnnouncements,
  setReadAnnouncements,
} from "@/redux/slices/announcementsSlice";
import { FC, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { instructorType } from "@/lib/models/Course";
import { User } from "next-auth";
import { usePathname, useRouter } from "next/navigation";
import { AppDispatch, RootState } from "@/redux/store";
import { IAnnouncement } from "@/type/Announcement";
import { useSession } from "next-auth/react";
import axios from "axios";
import { useTranslation } from "@/hooks/useTranslation";

const Announcements: FC<{ session: User }> = ({ session }) => {
  const { t } = useTranslation("Announcements");
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { announcements, loadingAnnouncements } = useSelector(
    (state: RootState) => state.announcements
  );

  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<IAnnouncement | null>(null);
  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState<
    string | null
  >(null);
  const { readAnnouncements } = useSelector(
    (state: RootState) => state.announcements
  );
  const [instructor, setInstructor] = useState<instructorType | null | User>(
    null
  );

  useEffect(() => {
    setSelectedAnnouncement(
      announcements.find((item) => item._id === selectedAnnouncementId) || null
    );
  }, [selectedAnnouncementId, announcements]);

  useEffect(() => {
    if (session) {
      if (!announcements || announcements.length === 0)
        dispatch(fetchAnnouncements());
    }
  }, [session, dispatch, pathname]);

  useEffect(() => {
    if (!selectedAnnouncement) return;
    const handleSender = async ({
      id,
      announcementId,
    }: {
      id?: string;
      announcementId: string;
    }) => {
      const response = await axios.post(`/api/announcements/details`, {
        id,
        announcementId,
      });
      if (id === "00000") return;
      setInstructor(response.data);
    };
    if (selectedAnnouncement && selectedAnnouncement._id) {
      handleSender({
        id: selectedAnnouncement.courseInfo[0]
          ? selectedAnnouncement.courseInfo[0].instructor
          : "00000",
        announcementId: selectedAnnouncement._id,
      });
    }
  }, [selectedAnnouncement]);

  return (
    <div
      className="w-full bg-white dark:bg-white/5 border border-zinc-300 shadow-md lg:col-span-2 rounded dark:border-white/50"
      data-testid="announcement-container"
    >
      <div
        className="w-full flex md:flex-row flex-col justify-between px-3 py-2"
        data-testid="announcement-header"
      >
        <div data-testid="announcement-header-left">
          <p className="h5 text-primary font-semibold">{t("title")}</p>
          <p className="text-sm text-primary leading-none">{t("subtitle")}</p>
        </div>
        <div
          className="flex items-center gap-2 text-zinc-400 md:justify-start justify-between max-md:pt-2"
          data-testid="announcement-header-right"
        >
          <div
            className="flex gap-2 items-center"
            data-testid="announcement-role"
          >
            <p className="text-sm px-1 border-l-4 border-lightPrimary">
              {session.role === "admin"
                ? t("roles.principalYou")
                : t("roles.principal")}
            </p>
            <p className="text-sm px-1 border-l-4 border-secondary">
              {session.role === "instructor"
                ? t("roles.you")
                : t("roles.teacher")}
            </p>
          </div>
          {session.role !== "student" && (
            <Link href="/iLearn/create?type=Announcement">
              <button
                className="button bg-primary text-white flex items-center"
                data-testid="create-announcement-button"
              >
                <PlusIcon /> {t("createButton")}
              </button>
            </Link>
          )}
        </div>
      </div>

      <div
        className={`min-h-52 h-full flex-1 max-h-72`}
        data-testid="announcement-list"
      >
        {loadingAnnouncements ? (
          Array.from({ length: 3 }).map((_, index) => (
            <LineSkeleton data-testid="line-skeleton" index={3} key={index} />
          ))
        ) : announcements?.length > 0 ? (
          Array.from({
            length: announcements.length > 3 ? 3 : announcements.length,
          }).map((_, index) => {
            const item = announcements[index];
            const isSeen = readAnnouncements.includes(announcements[index]._id);
            const isRead =
              session &&
              announcements[index].students &&
              announcements[index].students.includes(session._id);
            return (
              <div
                key={index}
                className={`border-t ${
                  !isRead
                    ? isSeen
                      ? "hover:bg-gray-200 dark:hover:bg-gray-200/10"
                      : "bg-zinc-200 dark:bg-white/5"
                    : "hover:bg-gray-200 dark:hover:bg-gray-200/10"
                }  cursor-pointer border-gray-300 dark:border-white/30 py-2 ${
                  item.createdBy.role === "admin" &&
                  "border-l-4 !border-l-lightPrimary"
                } ${
                  item.createdBy.role === "instructor" &&
                  "border-l-4 !border-l-secondary"
                } px-3 dark:text-white/90`}
                data-testid={`announcement-${item._id}`}
                onClick={() => {
                  if (!isSeen) {
                    dispatch(
                      setReadAnnouncements([...readAnnouncements, item._id])
                    );
                  }
                  setSelectedAnnouncementId(item._id);
                }}
              >
                <h3
                  className="text-lg font-semibold tracking-wide uppercase"
                  data-testid={`announcement-title-${item._id}`}
                >
                  {item.title}
                </h3>
                <p
                  className="text-sm text-gray-600 dark:text-gray-300 w-full truncate"
                  data-testid={`announcement-description-${item._id}`}
                >
                  {item.description}
                </p>
                <p
                  className="text-xs text-gray-500 dark:text-gray-400"
                  data-testid={`announcement-date-${item._id}`}
                >
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>
            );
          })
        ) : (
          <div
            className="w-full h-52 flex items-center justify-center"
            data-testid="no-announcement"
          >
            <p className="text-gray-500 text-sm text-center py-2">
              {t("noAnnouncements")}
            </p>
          </div>
        )}
      </div>
      <div
        className={`w-full px-3 border-t border-gray-300 dark:border-white/50 py-2 flex items-center justify-center ${
          announcements?.length <= 3 && "hidden"
        } text-darkPrimary underline gap-1`}
      >
        <Link href="/iLearn/announcements" className="flex">
          <EyeIcon />
          <span> {t("seeMore")}</span>
        </Link>
      </div>

      <PopupModal
        onClose={() => setSelectedAnnouncementId(null)}
        visible={selectedAnnouncementId && selectedAnnouncement ? true : false}
      >
        <h3 className="h3 font-bold text-darkPrimary dark:text-primary mb-3">
          {selectedAnnouncement?.courseId.toString() !== "all" &&
          selectedAnnouncement?.courseInfo &&
          selectedAnnouncement?.courseInfo.length > 0
            ? selectedAnnouncement?.courseInfo[0].title
            : t("generalAnnouncement")}
        </h3>

        <p className="body-2 text-gray-700 dark:text-gray-300 mb-3">
          {selectedAnnouncement?.courseId.toString() !== "all" &&
          selectedAnnouncement?.courseInfo &&
          selectedAnnouncement?.courseInfo.length > 0
            ? selectedAnnouncement?.courseInfo[0].description
            : t("generalAnnouncementDescription")}
        </p>

        {selectedAnnouncement?.courseId.toString() !== "all" &&
          selectedAnnouncement?.courseInfo &&
          selectedAnnouncement?.courseInfo.length > 0 && (
            <span className="inline-block bg-primary text-white text-xs font-bold px-3 py-1 rounded-md mb-4">
              {selectedAnnouncement?.courseInfo[0].category}
            </span>
          )}

        <div className="w-full min-h-16 border border-black/60 dark:border-white/40 p-4 mt-3 rounded-md bg-white/70 dark:bg-white/5 relative">
          <h5 className="h5 font-semibold text-secondary dark:text-secondary border-b border-secondary pb-1 mb-2">
            {selectedAnnouncement?.title}
          </h5>
          <p className="body-2 text-gray-800 dark:text-gray-200">
            {selectedAnnouncement?.description}
          </p>
        </div>

        <div className="mt-6 flex items-center gap-4 border-t border-gray-300 dark:border-white/30 pt-4">
          <Link
            href={`/iLearn/profile/${selectedAnnouncement?.createdBy.username}`}
            className="flex items-center gap-4 group"
          >
            {selectedAnnouncement?.createdBy?.picture ? (
              <Image
                src={selectedAnnouncement.createdBy.picture}
                alt={selectedAnnouncement.createdBy.name || "profile"}
                width={64}
                height={64}
                className="w-16 h-16 rounded-full object-cover border"
              />
            ) : selectedAnnouncement?.createdBy?.name ? (
              <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-lg">
                {selectedAnnouncement.createdBy.name.charAt(0).toUpperCase()}
              </div>
            ) : (
              <User2 className="w-16 h-16 bg-zinc-300 rounded-full text-white p-2" />
            )}
            <div>
              <p className="font-semibold group-hover:underline text-sm">
                {selectedAnnouncement?.createdBy.name}{" "}
                {session._id === selectedAnnouncement?.createdBy.id && t("you")}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {selectedAnnouncement?.createdBy.about}
              </p>
            </div>
          </Link>
          <span className="ml-auto text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
            <Clock10 size={16} />
            {new Date(selectedAnnouncement?.createdAt || "").toLocaleString()}
          </span>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Link
            href={
              selectedAnnouncement?.courseId.toString() === "all"
                ? "/iLearn/courses"
                : `/iLearn/courses/${selectedAnnouncement?.courseId}`
            }
          >
            <button className="bg-secondary hover:bg-secondary text-white px-4 py-2 rounded">
              {t("continue")}
            </button>
          </Link>
          <button
            className="bg-primary hover:bg-darkPrimary text-white px-4 py-2 rounded"
            onClick={() => setSelectedAnnouncementId(null)}
          >
            {t("gotIt")}
          </button>
        </div>
      </PopupModal>
    </div>
  );
};

export default Announcements;
