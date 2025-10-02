"use client";

import { useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import { fetchRandomUsers } from "@/redux/slices/userSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { FC, useEffect, useState } from "react";
import PersonCard, { PersonCardSkeleton } from "@/components/PersonCard";
import ErrorBox from "@/components/ErrorBox";
import { useTranslation } from "@/hooks/useTranslation";

const PeoplePage: FC = () => {
  const { t } = useTranslation("PeoplePage");
  const dispatch = useDispatch<AppDispatch>();
  const { data, loading, error } = useSelector(
    (state: RootState) => state.user.randomUsers
  );
  const [peopleList, setPeopleList] = useState(data);

  useEffect(() => {
    if (!data || data.length === 0)
      dispatch(fetchRandomUsers()).then((res: any) => {
        if (res.meta.requestStatus === "fulfilled") {
          setPeopleList(res.payload);
        }
      });
  }, [dispatch, data]);

  return (
    <main className="h-full flex-1 px-4 py-6">
      <h4 className="h4 font-semibold text-darkPrimary dark:text-zinc-200">
        {t("title")}
      </h4>
      <p className="body-2 text-primary leading-none mb-5">
        {t("description")}
      </p>
      <div className="flex gap-x-4 gap-y-3 flex-wrap w-full">
        {data?.length > 0 ? (
          data.map((user, index) => <PersonCard person={user} key={index} />)
        ) : loading ? (
          Array.from({ length: 8 }).map((_, index) => (
            <PersonCardSkeleton key={index} />
          ))
        ) : (
          <div className="w-full h-52 flex items-center justify-center">
            <p className="text-gray-500 text-sm text-center py-2">
              {t("noUser")}
            </p>
          </div>
        )}
        {error && <ErrorBox />}
      </div>
    </main>
  );
};

export default PeoplePage;
