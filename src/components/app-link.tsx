import { type AnchorHTMLAttributes, forwardRef } from "react";
import { Link } from "react-router";

const EXTERNAL_OR_SERVER_HREF = /^(?:https?:|mailto:|tel:|\/\/|\/cdn-cgi\/)/;

export const AppLink = forwardRef<
	HTMLAnchorElement,
	AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
>(function AppLink({ href, className, children, ...props }, ref) {
	if (EXTERNAL_OR_SERVER_HREF.test(href)) {
		return (
			<a ref={ref} href={href} className={className} {...props}>
				{children}
			</a>
		);
	}
	return (
		<Link ref={ref} to={href} className={className} {...props}>
			{children}
		</Link>
	);
});
