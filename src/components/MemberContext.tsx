"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { FamilyMember } from "@/lib/types";

type Ctx = {
  members: FamilyMember[];
  activeMember: FamilyMember | null;
  setActiveMember: (m: FamilyMember) => void;
  refreshMembers: () => Promise<void>;
  loading: boolean;
};

const MemberContext = createContext<Ctx>({
  members: [],
  activeMember: null,
  setActiveMember: () => {},
  refreshMembers: async () => {},
  loading: true,
});

export function MemberProvider({ children }: { children: ReactNode }) {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [activeMember, setActive] = useState<FamilyMember | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshMembers() {
    const supabase = createClient();
    const { data } = await supabase
      .from("family_members")
      .select("*")
      .order("created_at");
    const list = (data as FamilyMember[]) ?? [];
    setMembers(list);
    const savedId =
      typeof window !== "undefined"
        ? localStorage.getItem("hah_active_member")
        : null;
    const saved = list.find((m) => m.id === savedId);
    setActive(saved ?? list[0] ?? null);
    setLoading(false);
  }

  useEffect(() => {
    refreshMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function setActiveMember(m: FamilyMember) {
    setActive(m);
    localStorage.setItem("hah_active_member", m.id);
  }

  return (
    <MemberContext.Provider
      value={{ members, activeMember, setActiveMember, refreshMembers, loading }}
    >
      {children}
    </MemberContext.Provider>
  );
}

export function useMember() {
  return useContext(MemberContext);
}
