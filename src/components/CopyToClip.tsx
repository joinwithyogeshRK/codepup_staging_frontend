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
    className="px-1 py-1 text-gray-800 rounded-lg hover:bg-gray-300 active:scale-95 transition text-xs"
  >
    <Copy className="" />
  </button>
  {copied && (
    <span className="text-green-600 text-sm font-medium">
      ✅ Link copied!
    </span>
  )}
</div>

  );
};

export default CopyLinkButton;
