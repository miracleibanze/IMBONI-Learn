"use client";

import { FC, useEffect, useState } from "react";
import {
  notFound,
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import Image from "next/image";
import Login from "@/components/Login";
import Register from "@/components/Register";
import PopupModal from "@/components/designs/PopupModal";
import { signIn, signOut, useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { LoadingCircle, LoadingIcon } from "@/app/loading";
import ErrorBox from "@/components/ErrorBox";
import { ArrowLeft, UserCircle2 } from "lucide-react";

const MOCK_USERS = [
  "quinsmith12@gmail.com",
  "michaeljdon@gmail.com",
  "mkgeorge@gmail.com",
];

const VALID_ROUTES = ["login", "register", "production"];

export default function Page() {
  const { authentication }: { authentication: string } = useParams();
  const { data: session } = useSession();
  const router = useRouter();
  const { user, loadingUser, error } = useSelector(
    (state: RootState) => state.user
  );

  const [isChoosingToContinue, setIsChoosingToContinue] = useState(true);
  const [isChoosingDashboard, setIsChoosingDashboard] = useState(false);
  const [haveChosenUser, setHaveChosenUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  const callBackUrl = searchParams?.get("callbackUrl") || "/iLearn";

  const handleSignIn = async (idx: number) => {
    setLoading(true);
    try {
      const password = process.env.NEXT_PUBLIC_DEMO_PASSWORD;

      await signIn("credentials", {
        email: MOCK_USERS[idx],
        password,
        redirect: false,
      });

      setHaveChosenUser(true);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!VALID_ROUTES.includes(authentication)) {
      notFound();
    }
  }, [authentication]);

  // useEffect(() => {
  //   if (!user || user?._id !== session?.user._id) {
  //     dispatch(fetchUser());
  //   }
  // }, [dispatch, pathname, session?.user._id]);

  return (
    <section className="w-full flex flex-col bg-gray-950 text-black dark:text-white">
      {/* Navbar */}
      <nav className="fixed top-0 right-0 left-0 z-[9999] bg-gradient-to-br from-sky-700 to-indigo-700 shadow-sm p-2 flex items-center justify-between px-6">
        <Image
          src="/logo.png"
          alt="LearnTech Logo"
          width={150}
          height={50}
          className="cursor-pointer transition-transform hover:scale-105"
          onClick={() => router.push("/")}
        />
      </nav>

      <PopupModal
        noBackdrop={true}
        visible={authentication !== "register"}
        noClose={true}
        marginTop={16}
        className="flex-center shadow-md shadow-sky-600"
      >
        
        {isChoosingToContinue && (
          <div className="max-w-lg text-center space-y-4">
          
                  {authentication === "login" && <Login demo={() => {
                  setIsChoosingDashboard(true);
                  setIsChoosingToContinue(false);
                }} />}
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-200 z-50">
            <LoadingIcon className="flex-0" />
          </div>
        )}
        {/* Dashboard Selection */}
        {(isChoosingDashboard || loadingUser) && (
          <>
          <button
          className="button bg-sky-600 text-white flex gap-1 items-center"
          onClick={async () => {
            if (isChoosingToContinue) {
              console.log("on second");
              return router.back();
            }
            if (isChoosingDashboard) {
              if (!haveChosenUser) {
                console.log("on second");
                setIsChoosingDashboard(false);
                setIsChoosingToContinue(true);
                return;
              } else {
                console.log("on third");
                setHaveChosenUser(false);
                await signOut();
              }
            }
          }}
        >
          <ArrowLeft size={16} /> Back
        </button>
          <div className="max-w-lg text-center space-y-4 relative">
            <h3 className="h3 text-sky-600 font-bold">Welcome to LearnTech!</h3>
            {!haveChosenUser ? (
              <>
                <p className="body-1">
                  Choose a demo account to explore the site without
                  complications.
                </p>
                <div className="flex flex-col gap-3 mt-4">
                  {["Student", "Instructor", "Admin"].map((role, idx) => (
                    <button
                    key={role}
                    className={`px-4 py-2 rounded text-white font-medium hover:scale-105 transition-transform ${
                        idx === 0
                        ? "bg-violet-600"
                        : idx === 1
                        ? "bg-green-600"
                        : "bg-sky-600"
                      }`}
                      onClick={() => handleSignIn(idx)}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="body-1">
                  You have selected a demo account. Here are your details:
                </p>
                <div className="flex items-center gap-3 mt-3">
                  {user?.picture ? (
                    <Image
                    src={user.picture}
                    alt="Profile"
                      width={64}
                      height={64}
                      className="w-16 h-16 rounded-full object-cover"
                      />
                  ) : session?.user?.name ? (
                    <div className="w-[5rem] h-[6rem] flex items-center justify-center rounded-md bg-primary text-white font-semibold text-2xl">
                      {session.user.name.charAt(0).toUpperCase()}
                    </div>
                  ) : (
                    <UserCircle2 className="w-[5rem] h-[6rem] text-gray-400" />
                  )}
                  <div className="text-left text-sm border-l border-gray-300 pl-3">
                    <p>
                      Name: <strong>{session?.user?.name}</strong>
                    </p>
                    <p>
                      Email: <strong>{session?.user?.email}</strong>
                    </p>
                    <p>
                      Role: <strong>{session?.user?.role}</strong>
                    </p>
                    <p>
                      {session?.user?.role === "instructor"
                        ? "Created"
                        : "Enrolled"}{" "}
                      Courses: <strong>{user?.myCourses?.length ?? 0}</strong>
                    </p>
                    {user?.role === "student" && (
                      <p>
                        Subscription plan:{" "}
                        <strong>{user?.subscriptionPlan}</strong>
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-3">
                  <button
                    className="py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded shadow"
                    onClick={async () => {
                      await signOut({ callbackUrl: "/" });
                    }}
                    >
                    Cancel
                  </button>
                  <button
                    className="py-2 px-4 bg-sky-600 hover:bg-sky-700 text-white rounded shadow"
                    onClick={() => router.push(callBackUrl)}
                    >
                    Continue
                  </button>
                </div>
              </>
            )}
            {error && <ErrorBox />}
          </div>
      </>
        )}
      {/* Auth Pages */}
      </PopupModal>

                  {/* {authentication === "login" && <Login />} */}
                  {authentication === "register" && <Register />}
    </section>
  );
}
