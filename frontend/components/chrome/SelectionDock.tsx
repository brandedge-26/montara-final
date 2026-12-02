"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { Icon } from "../Icons";

export function SelectionDock() {
  const { compare, builder, t } = useApp();
  const hidden = !compare.length && !builder.length;

  return (
    <div id="selection-dock" className="selection-dock" hidden={hidden}>
      {compare.length > 0 && (
        <Link href="/compare">
          <Icon id="compare" />
          <span>
            {t("比較", "Compare")} {compare.length}/3
          </span>
        </Link>
      )}
      {builder.length > 0 && (
        <Link href="/ritual-builder">
          <Icon id="spark" />
          <span>
            {t("我的儀式", "My ritual")} <b>{builder.length}</b>
          </span>
        </Link>
      )}
    </div>
  );
}
