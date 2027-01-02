import {
	Avatar,
	AvatarFallback,
	AvatarImage,
	Sidebar as BasaltSidebar,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandPalette,
	SidebarBrand,
	SidebarFooter,
	SidebarGroup,
	SidebarHeader,
	SidebarItem,
	SidebarNav,
	SidebarSearch,
	SidebarToggle,
	SidebarUser,
	TooltipProvider,
} from "@nocoo/basalt";
import { useCallback, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import type { Session } from "../models/types";
import { sessionInitials } from "../viewmodels/session-view-model";
import { APP_VERSION } from "./app-version";
import { APP_NAME, BRAND_MARK_SRC } from "./brand";
import { NAV_GROUPS, type NavGroup } from "./navigation";

const ACCESS_LOGOUT_URL = "/cdn-cgi/access/logout";
export const SIDEBAR_COLLAPSED_KEY = "life.ai:sidebar-collapsed";

interface AppSidebarBodyProps {
	variant?: "desktop" | "mobile";
	enableShortcut?: boolean;
	onNavigate?: () => void;
	onDismiss?: () => void;
	userName: string;
	userEmail?: string;
	userAvatar?: string | null;
	sessionMode: Session["mode"] | null;
}

export type AppSidebarProps = AppSidebarBodyProps & {
	ariaLabel: string;
};

function AppSidebarBody({
	variant,
	enableShortcut = variant !== "mobile",
	onNavigate,
	onDismiss,
	userName,
	userEmail,
	userAvatar,
	sessionMode,
}: AppSidebarBodyProps) {
	const location = useLocation();
	const routerNavigate = useNavigate();
	const [searchOpen, setSearchOpen] = useState(false);
	const pathname = location.pathname;

	const navigate = useCallback(
		(href: string) => {
			setSearchOpen(false);
			routerNavigate(href);
			onNavigate?.();
		},
		[onNavigate, routerNavigate],
	);

	const avatar = (
		<Avatar>
			{userAvatar ? <AvatarImage src={userAvatar} alt={userName} /> : null}
			<AvatarFallback>{sessionInitials(userName)}</AvatarFallback>
		</Avatar>
	);

	const renderGroup = (group: NavGroup) => (
		<SidebarGroup key={group.id} label={group.label}>
			{group.items.map((item) => (
				<SidebarItem
					key={item.href}
					icon={<item.icon className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />}
					label={item.label}
					active={pathname === item.href}
					onClick={() => navigate(item.href)}
				/>
			))}
		</SidebarGroup>
	);

	return (
		<>
			<SidebarHeader>
				<SidebarBrand
					logo={<img src={BRAND_MARK_SRC} alt={APP_NAME} width={24} height={24} />}
					name={APP_NAME}
					version={`v${APP_VERSION}`}
					action={
						variant === "mobile" ? (
							<SidebarToggle
								mode="dismiss"
								dismissLabel="关闭导航菜单"
								{...(onDismiss ? { onDismiss } : {})}
							/>
						) : (
							<SidebarToggle expandLabel="展开侧栏" collapseLabel="收起侧栏" />
						)
					}
				/>
			</SidebarHeader>
			<SidebarNav aria-label="页面">
				<SidebarSearch
					registerShortcut={enableShortcut}
					onClick={(event) => {
						event.preventDefault();
						setSearchOpen(true);
					}}
				>
					搜索
				</SidebarSearch>
				{NAV_GROUPS.map(renderGroup)}
			</SidebarNav>
			<SidebarFooter>
				<SidebarUser
					name={userName}
					email={userEmail}
					avatar={avatar}
					tooltip={userName}
					{...(sessionMode === "access"
						? { signOutHref: ACCESS_LOGOUT_URL, signOutLabel: "退出登录" }
						: {})}
				/>
			</SidebarFooter>

			<CommandPalette open={searchOpen} onOpenChange={setSearchOpen}>
				<CommandInput placeholder="搜索页面…" />
				<CommandList>
					<CommandEmpty>没有匹配的页面</CommandEmpty>
					{NAV_GROUPS.map((group) => (
						<CommandGroup key={group.id} heading={group.label}>
							{group.items.map((item) => (
								<CommandItem
									key={item.href}
									value={`${group.label} ${item.label}`}
									onSelect={() => navigate(item.href)}
								>
									<item.icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
									<span>{item.label}</span>
								</CommandItem>
							))}
						</CommandGroup>
					))}
				</CommandList>
			</CommandPalette>
		</>
	);
}

export function AppSidebar({ ariaLabel, variant = "desktop", ...bodyProps }: AppSidebarProps) {
	return (
		<TooltipProvider delayDuration={0}>
			<BasaltSidebar aria-label={ariaLabel} resizable={false}>
				<AppSidebarBody variant={variant} {...bodyProps} />
			</BasaltSidebar>
		</TooltipProvider>
	);
}
