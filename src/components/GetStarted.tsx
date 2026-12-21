import { NoiseBackground } from "@/components/ui/noise-background";
import { cn } from "@/lib/utils";

const COLORS = ["rgb(255, 100, 150)", "rgb(100, 150, 255)", "rgb(255, 200, 100)"];

export default function GetStarted({ href, big, children = "Get Started" }: { href: string; big?: boolean; children?: string }) {
    return (
        <NoiseBackground containerClassName={cn("w-fit rounded-full", big ? "p-2" : "p-1")} gradientColors={COLORS}>
            <a href={href} className={cn("inline-flex h-full w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-gradient-to-r from-neutral-100 via-neutral-100 to-white text-black transition-transform duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[.98] dark:from-black dark:via-black dark:to-neutral-900 dark:text-white", big ? "px-7 py-3 text-lg" : "px-4 py-2 text-sm")}>
                {children}
            </a>
        </NoiseBackground>
    );
}
