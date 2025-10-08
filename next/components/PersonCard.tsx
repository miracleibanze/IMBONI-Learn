"use client";

import { FC } from "react";
import { UserType } from "@/type/User";
import Image from "next/image";
import { User } from "lucide-react";
import { LineSkeleton } from "@/components/designs/Skeletons";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";

export const PersonCardSkeleton: FC = () => (
  <div className="w-52 h-72 rounded-lg border shadow flex flex-col">
    <div className="w-full bg-zinc-200 dark:bg-white/20 h-20 skeleton-shimmer" />
    <div className="w-20 bg-white dark:bg-white/5 h-20 aspect-square -translate-y-1/2 rounded-full ml-2" />
    <div className="w-full h-full flex-1 -translate-y-8">
      <LineSkeleton noBorder index={4} />
    </div>
  </div>
);

const PersonCard: FC<{ person: Partial<UserType>; className?: string }> = ({
  person,
  className,
}) => {
  const { t } = useTranslation("PersonCard");

  return (
    <div
      key={person._id}
      className={`md:w-52 w-full h-72 min-h-max rounded-lg border border-zinc-500 dark:border-white/50 shadow flex flex-col overflow-hidden hover:scale-[1.02] transition-all ${
        className ? className : ""
      }`}
    >
      <div className="w-full bg-primary dark:bg-darkPrimary h-20 relative flex justify-end items-center">
        <span className="absolute top-14 right-3 text-sm text-secondary">
          {person.role}
        </span>
        <Image
          src="/logo.png"
          alt="logo"
          width={200}
          height={80}
          className="w-full h-full p-5 pr-3 pt-3 pb-6 object-contain object-right rounded"
          priority={true}
        />
      </div>
      {person?.picture ? (
        <Image
          src={person.picture}
          alt={person.name || "profile"}
          width={140}
          height={140}
          className="object-cover w-20 h-20 aspect-square -translate-y-1/2 rounded-full ml-2"
        />
      ) : person?.name ? (
        <div className="w-20 h-20 aspect-square -translate-y-1/2 rounded-full bg-primary flex items-center justify-center text-white font-semibold ml-2">
          {person.name.charAt(0).toUpperCase()}
        </div>
      ) : (
        <div className="w-20 h-20 aspect-square -translate-y-1/2 rounded-full bg-zinc-300 dark:bg-white p-3 ml-2">
          <User className="w-full h-full" color="white" />
        </div>
      )}

      <div className="flex-1 -translate-y-10 p-3 relative">
        <p className="font-semibold leading-tight">{person.name}</p>
        <p className="truncate-two-lines text-sm mb-2 leading-tight">
          {person.about || t("noDescription")}
        </p>
        <p className="md:text-sm text-xs text-zinc-500 dark:text-white/70 italic mb-4">
          {person.email}
        </p>
        <div className="flex justify-between">
          <button className="bg-primary text-white rounded-md py-1 text-sm px-3">
            {t("contact")}
          </button>
          <Link href={`/iLearn/profile/${person.username}`}>
            <button className="bg-primary text-white rounded-md py-1 text-sm px-3">
              {t("details")}
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PersonCard;
