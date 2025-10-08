import Header from "../Header";

interface LayoutProps {
    children: React.ReactNode;
    hideHeader?: boolean;
}

function Layout({ children, hideHeader }: LayoutProps) {
    return (
        <>
            {!hideHeader && <Header />}
            <div>{children}</div>
        </>
    );
}

export default Layout;
