"use client";

import React, { FC, Suspense, useState } from "react";
import { redirect, useSearchParams } from "next/navigation";
import Image from "next/image";
import { pcBook1, pcBook4 } from "@/assets";
import { getSession, signIn } from "next-auth/react";
import Loading from "@/app/loading";
import { useTranslation } from "@/hooks/useTranslation";

const RegisterComponent: FC = () => {
  const { t } = useTranslation("Register");
  const searchParams = useSearchParams();
  const callBackUrl = searchParams?.get("callbackUrl") || "/iLearn";

  const [password, setPassword] = useState("");
  const [passwordTest, setPasswordTest] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLogginIn, setIsLogginIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [validation, setValidation] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
    updates: false,
  });

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    setIsRegistering(true);
    e.preventDefault();

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message);
        throw new Error(data.message || t("registerError"));
      }

      setStep(3);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsRegistering(false);
    }
  };

  const handleLogin = async () => {
    setIsLogginIn(true);
    const { email, password } = formData;
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) setError(result.error);
    else {
      const userSession = await getSession();
      if (userSession) {
        localStorage.setItem("learnTech", JSON.stringify(userSession.user));
      }
      redirect(callBackUrl);
    }

    setIsLogginIn(false);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPasswordTest(value);

    setValidation({
      length: value.length >= 8,
      uppercase: /[A-Z]/.test(value),
      lowercase: /[a-z]/.test(value),
      number: /\d/.test(value),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(value),
    });
  };

  const handlePassword = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    setFormData((prev) => ({ ...prev, password: value }));
  };

  const handleFormData = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData((prevData) => ({
      ...prevData,
      [event.target.name]: event.target.value,
    }));

    if (event.target.name === "role" && event.target.value !== "student") {
      setIsPremium(true);
    } else setIsPremium(false);
  };

  return (
    <main className="w-full flex-1 h-full container flex items-center justify-center relative pt-20">
      <div className="absolute inset-0">
        <Image
          src={pcBook4}
          alt={t("backgroundImageAlt")}
          className="h-full w-full object-cover object-full"
        />
        <div className="absolute inset-0 backdrop-blur-lg" />
      </div>

      <div className="shadow-lg w-full sm:max-w-lg max-w-md rounded-2xl backdrop-blur-3xl bg-black/40 z-[10] overflow-hidden border-white/50 border-2">
        <div className={`p-8 text-white ${step !== 0 && "hidden"}`}>
          <h4 className="h4 font-bold">{t("registerTitle")}</h4>
          <p className="body-2">{t("registerSubtitle")}</p>
        </div>

        <form
          onSubmit={handleRegister}
          className="relative px-8 py-4 text-white rounded-b-2xl"
        >
          <p className="body-2 mb-5 text-red-500 mt-2">
            {error === "missing" && t("errorMissing")}
          </p>

          {step === 0 && (
            <>
              <div className="sm:flex gap-5">
                <label>
                  {t("fullName")}:
                  <input
                    className="input !text-white flex-1 w-full mb-3"
                    type="text"
                    placeholder={t("fullNamePlaceholder")}
                    name="name"
                    value={formData.name}
                    onChange={handleFormData}
                    required
                  />
                </label>
              </div>
              <label>
                {t("email")}:
                <input
                  className="input !text-white mb-3"
                  type="text"
                  name="email"
                  placeholder={t("emailPlaceholder")}
                  value={formData.email}
                  onChange={handleFormData}
                  required
                />
              </label>
              <span className="block font-semibold">{t("receiveUpdates")}</span>
              <label htmlFor="updates" className="leading-tight">
                <input
                  type="checkbox"
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      updates: e.target.checked,
                    }))
                  }
                  name="updates"
                  id="updates"
                />{" "}
                {t("updatesAgreement")}
              </label>
              <div className="w-full flex justify-end">
                <button
                  className={`button rounded-full !bg-primary text-white relative left-0`}
                  onClick={() => setStep(1)}
                >
                  {t("next")}
                </button>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <button
                disabled={password !== passwordTest && password !== ""}
                className={`slide-in button rounded-full border hover:border-primary text-zinc-800 relative left-0 mb-8`}
                onClick={() => setStep(0)}
              >
                {t("back")}
              </button>

              <label
                htmlFor="password"
                className="slide-in block body-2 font-medium text-white"
              >
                {t("password")}:
              </label>
              <div className="slide-in mt-1 w-full border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary bg-transparent flex mb-4">
                <input
                  type={showPassword ? "text" : "password"}
                  value={passwordTest}
                  onChange={handlePasswordChange}
                  placeholder={t("passwordPlaceholder")}
                  className="flex-1 w-full px-4 py-2 rounded-md outline-none bg-transparent text-white"
                />
                <span
                  className="flex items-center justify-center rounded-r-md p-1 border-l cursor-pointer"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i
                    className={`fas text-lg text-white/80 px-1 py-0.5 ${
                      !showPassword ? "fa-eye" : "fa-eye-slash"
                    }`}
                  ></i>
                </span>
              </div>

              {/* Validation messages */}
              <div className="slide-in space-y-1">
                <p className="text-white/80">{t("minChars")}</p>
                <p className="text-white/80">{t("uppercaseLetter")}</p>
                <p className="text-white/80">{t("lowercaseLetter")}</p>
                <p className="text-white/80">{t("number")}</p>
                <p className="text-white/80">{t("specialChar")}</p>

                <label
                  htmlFor="password"
                  className="block body-2 font-medium text-white pt-4"
                >
                  {t("confirmPassword")}:
                </label>
                <div className="mt-1 w-full border border-gray-300 rounded-md shadow-sm flex">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    value={password}
                    onChange={handlePassword}
                    name="password"
                    placeholder={t("confirmPasswordPlaceholder")}
                    className="flex-1 w-full px-4 py-2 rounded-md outline-none bg-transparent"
                  />
                </div>
                <div className="w-full flex justify-end pt-4">
                  <button
                    disabled={password !== passwordTest && password !== ""}
                    className="button rounded-full !bg-primary text-white"
                    onClick={() => setStep(2)}
                  >
                    {t("next")}
                  </button>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="slide-in body-2 mb-4 font-semibold">
                {t("finalizeSetup")}
              </p>
              <label className="block text-white font-medium mb-2">
                {t("selectRole")}
              </label>
              <select
                id="role"
                name="role"
                className="input !text-white w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-primary focus:outline-none"
                onChange={handleFormData}
                defaultValue="student"
              >
                <option value="student">{t("roleStudent")}</option>
                <option value="instructor">{t("roleInstructor")}</option>
                <option value="admin">{t("roleAdmin")}</option>
              </select>

              {isPremium && (
                <p className="text-white text-sm mt-2">{t("premiumInfo")}</p>
              )}

              <button
                type="submit"
                disabled={isRegistering || isPremium}
                className="slide-in button rounded-full text-white w-full py-3 text-lg font-medium shadow-md transition duration-200 bg-primary hover:bg-darkPrimary mt-4"
              >
                {isRegistering ? t("registering") : t("register")}
              </button>
            </>
          )}

          {step === 3 && (
            <>
              <h4 className="h4">{t("successTitle")}</h4>
              <p className="body-2">{t("successSubtitle")}</p>
              <button
                disabled={isLogginIn}
                className="button bg-primary text-white mt-3"
                onClick={handleLogin}
              >
                {isLogginIn ? t("continueLoading") : t("continue")}
              </button>
            </>
          )}

          <p className="pt-4 mt-4 border-t border-lightPrimary">
            {t("alreadyHaveAccount")}{" "}
            <span
              className="!text-lightPrimary backdrop-brightness-sm cursor-pointer"
              onClick={() => redirect("/login")}
            >
              {t("login")}
            </span>
          </p>
        </form>
      </div>
    </main>
  );
};

const Register: FC = () => (
  <Suspense fallback={<Loading />}>
    <RegisterComponent />
  </Suspense>
);

export default Register;
