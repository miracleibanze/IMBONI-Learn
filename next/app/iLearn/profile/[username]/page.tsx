"use client";

import Profile from "@/components/Profile";
import PublicUserProfile from "@/components/PublicUserProfile";
import { notFound, useParams, usePathname } from "next/navigation";
import { fetchDetailedUser } from "@/redux/slices/userSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { FC, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LoadingCircle, LoadingIcon } from "@/app/loading";
import { useTranslation } from "@/hooks/useTranslation";

export default function Page() {
  const { t } = useTranslation("userProfile");
  const { username }: { username: string } = useParams();
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();

  const { data, loading } = useSelector(
    (state: RootState) => state.user.detailedUser
  );
  const { user } = useSelector((state: RootState) => state.user);

  useEffect(() => {
    if (!username) {
      notFound();
    }
    if (username === user?.username) return;
    if (!data || data.username !== username) {
      dispatch(fetchDetailedUser(username));
    }
  }, [dispatch, pathname, username, user]);

  if (loading) {
    return (
      <p className="absolute inset-0 flex items-center justify-center bg-black/70 z-50">
        <LoadingIcon />
      </p>
    );
  }

  if (username !== user?.username && !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800">
            {t("userNotFound")}
          </h2>
          <p className="text-gray-600 mt-2">{t("unableToLoad")}</p>
        </div>
      </div>
    );
  }

  return username === user?.username ? (
    <Profile data={user} />
  ) : (
    <PublicUserProfile data={data} />
  );
}
