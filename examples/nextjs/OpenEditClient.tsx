"use client";

/**
 * Next.js drop-in Client Component.
 * Copy this file into your Next app and fix the import path to OpenEdit.
 */
import { useRef } from "react";
import { OpenEdit, type OpenEditHandle } from "@openedit/react";

type OpenEditClientProps = {
  initialContent?: string;
};

export function OpenEditClient({
  initialContent = "<p>Hello from <strong>Next.js</strong> + OpenEdit.</p>",
}: OpenEditClientProps) {
  const ref = useRef<OpenEditHandle>(null);

  return (
    <div>
      <OpenEdit
        ref={ref}
        content={initialContent}
        theme="auto"
        placeholder="Start writing..."
        editable
        onChange={({ html }) => {
          // Optional: sync to React state, form fields, or a server action later.
          console.log(html);
        }}
      />
      <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
        <button type="button" onClick={() => ref.current?.focus("end")}>
          Focus
        </button>
        <button type="button" onClick={() => alert(ref.current?.getHTML() ?? "")}>
          Get HTML
        </button>
        <button type="button" onClick={() => ref.current?.clear()}>
          Clear
        </button>
      </div>
    </div>
  );
}

export default OpenEditClient;
