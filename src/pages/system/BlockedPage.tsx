import { texts } from "../../texts";

export default function BlockedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6 text-center">
      <p>{texts.errors.blocked}</p>
    </div>
  );
}
