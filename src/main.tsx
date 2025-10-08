import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App.tsx";
import "./index.css";

import Page404 from "@/pages/Page404";
import HomePage from "@/pages/Home/HomePageTemplate";
import About from "@/pages/About";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsOfService from "@/pages/TermsOfService";
import WalletExample from "@/components/examples/WalletExample";
import { Analytics } from "@vercel/analytics/react";

// Configure the router - Clean template with basic pages
const router = createBrowserRouter([
    {
        path: "/",
        element: (
            <App>
                <HomePage />
            </App>
        ),
        errorElement: <Page404 />,
    },
    {
        path: "/about",
        element: (
            <App>
                <About />
            </App>
        ),
    },
    {
        path: "/privacy",
        element: (
            <App>
                <PrivacyPolicy />
            </App>
        ),
    },
    {
        path: "/terms",
        element: (
            <App>
                <TermsOfService />
            </App>
        ),
    },
    {
        path: "/examples/wallet",
        element: (
            <App>
                <WalletExample />
            </App>
        ),
    },
]);

// Render the app
const rootElement = document.getElementById("root");
if (!rootElement) {
    throw new Error("Root element not found");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
    <React.StrictMode>
        <RouterProvider router={router} />
        <Analytics />
    </React.StrictMode>,
);
