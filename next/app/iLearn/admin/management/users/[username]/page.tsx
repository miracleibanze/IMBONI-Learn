"use client";

import PublicUserProfile from "@/components/PublicUserProfile";
import { useTranslation } from "@/hooks/useTranslation";
import {
  setBreadcrumbs,
  setBreadcrumbsEndpoint,
} from "@/redux/slices/BreadcrumbSlice";
import { fetchDetailedUser } from "@/redux/slices/userSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { notFound, useParams, usePathname } from "next/navigation";
import { FC, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function Page() {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation("userProfile");
  const { username }: { username: string } = useParams();
  const pathname = usePathname();

  useEffect(() => {
    dispatch(
      setBreadcrumbs([
        {
          name: "Users Management",
          href: "/iLearn/admin/management/users",
        },
      ])
    );
  }, []);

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
    dispatch(setBreadcrumbsEndpoint({ name: username }));
  }, [dispatch, pathname, username, user]);

  if (!data && !loading) {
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

  return <PublicUserProfile data={data} />;
}
