const platformAccounts = {
	ig: "starcovery",
	tt: "starcovery"
};
new URL("https://www.starcovery.com").host;
`${platformAccounts.tt}`, `${platformAccounts.ig}`;
const SITE_ICON_PATHS = {
	favicon: "/favicon.ico",
	logo: "/logo.svg",
	manifest: "/site.webmanifest",
	touchIcon: "/apple-touch-icon.png",
	wideLogo: "/logo-wide.png"
};
const LOGO_SIZE = 512;
const MANIFEST_ICON_SIZES = [192, LOGO_SIZE];
const manifestIconPath = (size) => `/icon-${size}.png`;
manifestIconPath(LOGO_SIZE);
[SITE_ICON_PATHS.logo, ...MANIFEST_ICON_SIZES.map((size) => ({
	path: manifestIconPath(size),
	sizes: `${size}x${size}`,
	type: "image/png"
}))];
const SANDCOVERY_ORIGIN = "https://www.sandcovery.com";
// ../sandcovery-contract/src/origin.ts
const API_PREFIX = "/api/v1";
Object.defineProperty(exports, "API_PREFIX", {
	enumerable: true,
	get: function() {
		return API_PREFIX;
	}
});
Object.defineProperty(exports, "SANDCOVERY_ORIGIN", {
	enumerable: true,
	get: function() {
		return SANDCOVERY_ORIGIN;
	}
});
