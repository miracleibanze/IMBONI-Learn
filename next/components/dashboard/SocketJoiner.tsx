"use client";

import { FC, useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { joinRoom } from "@/lib/socket";

const SocketJoiner: FC = () => {
  const { user } = useSelector((state: RootState) => state.user);

  useEffect(() => {
    if (user && user.myCourses) {
      user.myCourses.forEach((courseId: string) => {
        joinRoom(courseId);
      });
    }
  }, [user]);

  return null;
};

export default SocketJoiner;
