"use client";

import { getSession, signIn } from "next-auth/react";
import React, { FC, Suspense, useEffect, useState } from "react";
import { redirect, useSearchParams } from "next/navigation";
import Image from "next/image";
import { pcBook1, pcBook4 } from "@/assets";
import Loading from "@/app/loading";
import { useTranslation } from "@/hooks/useTranslation";
import { ArrowRight, MoveRight } from "lucide-react";

const LoginComponent: FC<{demo: () => void}> = ({demo}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLogginIn, setIsLogginIn] = useState(false);
  const searchParams = useSearchParams();
  const callBackUrl = searchParams?.get("callbackUrl") || "/iLearn";
  const { t } = useTranslation();

  useEffect(() => {
    setError("");
  }, [password, email]);

  const handleLogin = async (e: React.ChangeEvent<HTMLFormElement>) => {
    setIsLogginIn(true);
    e.preventDefault();
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError(result.error);
    } else {
      const userSession = await getSession();
      if (userSession) {
        localStorage.setItem("learnTech", JSON.stringify(userSession.user));
      }
      redirect(callBackUrl);
    }
    setIsLogginIn(false);
  };

  return (
    <div className="shadow-lg max-w-md rounded-2xl backdrop-blur-3xl z-[10] border-white/50 border-2 my-auto bg-black/40 text-start">
        <div className="p-8 text-white">
          <h4 className="h4 font-bold">{t("login.welcome")}</h4>
          <p className="body-2">
            {t("login.subtitle")}
            <br />
            {t("login.signInPrompt")}
          </p>
        </div>
        <div className="p-8">

          <button
            onClick={demo}
            className="button rounded-full !bg-secondary text-black block w-full flex justify-between items-center"
            >
            <span>Use a demo account</span> <span><ArrowRight className="bg-primary rounded-full -m-3 p-0.5" /></span>
          </button>
          <div className="relative mt-6 text-center">

          <div className="absolute h-0.5 text-secondary bg-primary top-1/2 -z-10 w-full flex-1" />
          <p className="rounded-full px-6 bg-primary w-min mx-auto">or</p>
            </div>
          </div>
        {/* Error message */}
        <p className="body-2 text-red-500 px-8 mb-3">{error !== "" && error}</p>

        {/* Form */}
        <form
          onSubmit={handleLogin}
          className="relative p-8 pt-0 rounded-b-2xl text-white"
        >
          <label>
            {t("login.email")} :
            <input
              className="input !text-white mb-5"
              type="email"
              placeholder={t("login.emailPlaceholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            {t("login.password")} :
            <input
              className="input !text-white"
              type={showPassword ? "text" : "password"}
              placeholder={t("login.passwordPlaceholder")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <label className="block cursor-pointer">
            <input
              type="checkbox"
              name="show"
              className="max-w-8 m-2"
              onChange={(event) => setShowPassword(event.target.checked)}
            />
            {t("login.showPassword")}
          </label>

          <p className="text-end !text-sky-600 mb-3 cursor-pointer">
            {t("login.forgotPassword")}
          </p>

          <button
            type="submit"
            disabled={isLogginIn}
            className="button rounded-full !bg-sky-600 text-white block w-full"
          >
            {isLogginIn ? t("login.loggingIn") : t("login.login")}
          </button>

          <p className="py-4 text-center">
            {t("login.noAccount")}{" "}
            <span
              className="text-sky-600 cursor-pointer"
              onClick={() => redirect("/register")}
            >
              {t("login.register")}
            </span>
            .
          </p>
        </form>
    </div>
  );
};

const Login: FC<{demo: () => void}> = ({demo}) => (
  <Suspense fallback={<Loading />}>
    <LoginComponent demo={demo} />
  </Suspense>
);

export default Login;
