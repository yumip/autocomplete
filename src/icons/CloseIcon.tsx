import type { SVGProps } from "react";

const CloseIcon = (props: SVGProps<SVGSVGElement>) => {
  const { width = 8, height = 8 } = props;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      fill="none"
      className="close-icon"
    >
      <path
        fill="#9F9F9F"
        fillRule="evenodd"
        d="M7.894.62a.364.364 0 0 0-.515-.513L4 3.486.62.106a.364.364 0 1 0-.513.515L3.486 4 .106 7.38a.364.364 0 0 0 .515.514L4 4.514l3.38 3.38a.364.364 0 0 0 .514-.515L4.514 4 7.894.62Z"
        clipRule="evenodd"
      />
    </svg>
  );
};

export default CloseIcon;
