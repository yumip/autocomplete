import type { SVGProps } from "react";

const SearchIcon = (props: SVGProps<SVGSVGElement>) => {
  const { width = 12, height = 12 } = props;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      fill="none"
      className="search-icon"
    >
      <path
        fill="#9F9F9F"
        fillRule="evenodd"
        d="M8.727 4.91a3.818 3.818 0 1 1-7.636 0 3.818 3.818 0 0 1 7.636 0Zm-.754 3.835a4.91 4.91 0 1 1 .771-.771l3.096 3.095a.546.546 0 0 1-.771.771L7.973 8.745Z"
        clipRule="evenodd"
      />
    </svg>
  );
};

export default SearchIcon;
