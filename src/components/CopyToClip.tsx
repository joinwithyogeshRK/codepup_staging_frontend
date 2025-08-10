import { Copy } from "lucide-react";
import { useState } from "react";

const CopyLinkButton = ({ link }: { link: string }) => {
  console.log(link);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset after 2s
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={handleCopy}
        className="px-1 py-1 text-xs  text-white rounded-lg hover:bg-blue-700 active:scale-95 transition"
      >
        <Copy className="" />
      </button>
      {copied && (
        <span className="text-green-500 text-sm font-medium">
          ✅ Link copied!
        </span>
      )}
    </div>
  );
};

export default CopyLinkButton;
