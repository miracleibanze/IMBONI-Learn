"use client";

import React, { FC, useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";
import { updateUserField } from "@/redux/slices/userSlice";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { UserSquare2 } from "lucide-react";
import Container from "@/components/designs/Container";
import { useTranslation } from "@/hooks/useTranslation";
import { setBreadcrumbs } from "@/redux/slices/BreadcrumbSlice";

export default function Page() {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation("profilePage");
  const { data: session } = useSession();
  const user = useSelector((state: RootState) => state.user.user);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    username: user?.username || "",
    about: user?.about || "",
    picture: user?.picture || "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await dispatch(updateUserField({ ...formData }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    dispatch(setBreadcrumbs([{ name: "Profile" }]));
  }, [dispatch]);

  return (
    <Container>
      <h2 className="text-xl font-semibold mb-4">{t("editProfile")}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Picture */}
        <div className="flex items-center gap-4">
          {user?.picture ? (
            <Image
              src={user.picture}
              width={200}
              height={200}
              alt={t("profilePicture")}
              className="w-[5rem] h-[6rem] object-cover"
            />
          ) : user?.name ? (
            <div className="w-[5rem] h-[6rem] flex items-center justify-center rounded-md bg-primary text-white font-semibold text-2xl">
              {user.name.charAt(0).toUpperCase()}
            </div>
          ) : (
            <UserSquare2 className="w-[5rem] h-[6rem] text-gray-400" />
          )}

          <input
            type="text"
            name="picture"
            value={formData.picture}
            onChange={handleChange}
            placeholder={t("profilePictureUrl")}
            className="flex-1 p-2 border rounded"
          />
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-1">
            {t("fullName")}
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          />
        </div>

        {/* Username */}
        <div>
          <label className="block text-sm font-medium mb-1">
            {t("username")}
          </label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          />
        </div>

        {/* About */}
        <div>
          <label className="block text-sm font-medium mb-1">{t("about")}</label>
          <textarea
            name="about"
            value={formData.about}
            onChange={handleChange}
            className="w-full p-2 border rounded h-24 resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-primary text-white rounded disabled:opacity-50"
        >
          {loading ? t("saving") : t("saveChanges")}
        </button>
      </form>
    </Container>
  );
}
