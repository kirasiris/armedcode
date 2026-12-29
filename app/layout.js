import "@/src/css/bootstrap.css";
import "@/src/css/global.css";
import "@/src/css/app.css";
import Script from "next/script";
import Menu from "@/layout/menu";
import Footer from "@/layout/footer";
import AdBlockingRecovery from "@/components/global/adblockingrecovery";
import AuthSync from "@/components/global/authsync";
import { CartProvider } from "@/context/cartcontext";
import { getGlobalData } from "@/helpers/globalData";
import { BootstrapClient } from "@/helpers/bootstrapClient";

const RootLayout = async ({ children }) => {
	const { auth, settings } = await getGlobalData();

	return (
		<html lang="en">
			{/* HEAD SHOULD NEVER BE WITHIN LAYOUT FILE AS IT WILL ALWAYS TRY TO FETCH INFORMATION FROM ITSELF UNLESS CHILD PAGES USE THEIR OWN LAYOUT FILES WHICH ARE NOT BEING USED */}
			<body>
				{/* Logging out in one tab logs out in every open tab */}
				<AuthSync userId={auth?.data?._id} />
				<CartProvider>
					<Menu
						auth={auth}
						title={settings?.data?.title}
						logo={settings?.data?.logo?.location?.secure_location}
						canonical={process.env.NEXT_PUBLIC_WEBSITE_URL}
					/>
					<main>{children}</main>
					<Footer canonical={process.env.NEXT_PUBLIC_WEBSITE_URL} />
				</CartProvider>
				<BootstrapClient />
				<Script
					async
					src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7136941557526274"
					crossOrigin="anonymous"
				/>
				{/* Ad Blocking Recovery */}
				<Script
					src="https://fundingchoicesmessages.google.com/i/pub-7136941557526274?ers=1"
					async
				/>
				<AdBlockingRecovery />
				<Script
					src="https://kit.fontawesome.com/4cde37f226.js"
					crossOrigin="anonymous"
					async
					defer={true}
				/>
				<Script
					src="https://code.iconify.design/1/1.0.7/iconify.min.js"
					async
					defer={true}
				/>
			</body>
		</html>
	);
};

export default RootLayout;
