// hooks/useUpdateUser.ts
import { signIn } from "next-auth/react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { updateUserInfo } from "@/redux/slices/userSlice";
import { UserType } from "@/type/User";

export const useUpdateUser = () => {
  const dispatch = useDispatch<AppDispatch>();

  const saveUserChanges = async (
    updates: Partial<UserType> & { password: string }
  ) => {
    const resultAction = await dispatch(updateUserInfo(updates));

    if (updateUserInfo.fulfilled.match(resultAction)) {
      // re-sign the user in so the session reflects new info
      const res = await signIn("credentials", {
        email: resultAction.payload.email,
        password: updates.password,
        redirect: false,
      });

      if (res?.error) return { error: res.error };
      return { data: resultAction.payload };
    }
    return { error: "Could not update user" };
  };

  return { saveUserChanges };
};
