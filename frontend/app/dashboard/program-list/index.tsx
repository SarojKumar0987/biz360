import React from "react";

import { getAnchorData, getLoginSource } from "@/utility/siteConfig";
import AdminView from "./adminView";
import { useAdminProgram } from "./services/useAdminProgram";
import { useUserProgram } from "./services/useUserProgramList";
import UserView from "./userView";

export default function ProgramListPage() {
  const [isAdmin, setIsAdmin] = React.useState<boolean | null>(null);
  const [isAnchorUser, setIsAnchorUser] = React.useState<boolean>(false);

  React.useEffect(() => {
    const init = async () => {
      const login = await getLoginSource();

      setIsAdmin(login === "admin_login");

      if (login === "user_login") {
        try {
          const anchorData = await getAnchorData();

          if (anchorData) {
            const parsed = JSON.parse(anchorData);
            setIsAnchorUser(!!parsed?.is_anchor);
          }
        } catch (e) {
          console.log("anchor data error", e);
        }
      }
    };

    init();
  }, []);

  if (isAdmin === null) return null;

  return isAdmin || isAnchorUser ? <AdminWrapper /> : <UserWrapper />;
}

const AdminWrapper = () => {
  const data = useAdminProgram();
  return <AdminView {...data} />;
};

const UserWrapper = () => {
  const data = useUserProgram();
  return <UserView {...data} />;
};
