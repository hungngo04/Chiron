"use client";

import Link from "next/link";

export default function Home() {
  return (
    <div>
      <h1>Welcome to the Next.js App</h1>
      <Link href="/student">
        <button>Go to Student Chat</button>
      </Link>

      <p></p>

      <Link href="/professor/Chat-function/ModelModification">
        <button>Go to Model Modification</button>
      </Link>

      <p></p>

      <Link href="/professor/Chat-function/ProfessorChat">
        <button>Go to ProfessorChat</button>
      </Link>

      <p></p>

      <Link href="/professor/Materials">
        <button>Go to Materials</button>
      </Link>

      <p></p>

      <Link href="/professor/Navigation-bar">
        <button>Go to Navigation-bar</button>
      </Link>

      <p></p>

    </div>
  );
}
