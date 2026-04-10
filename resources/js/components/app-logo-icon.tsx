import type { HTMLAttributes } from "react";

export default function AppLogoIcon(props: HTMLAttributes<HTMLSpanElement>) {
    return (
        <span
            {...props}
            className="text-2xl font-bold text-white"
        >
            KindPlate
        </span>
    );
}