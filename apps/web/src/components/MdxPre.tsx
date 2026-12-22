import type { ComponentProps } from "react";

export default function MdxPre(props: ComponentProps<"pre">) {
 return <pre {...props} tabIndex={0} aria-label="Đoạn mã có thể cuộn"/>;
}
