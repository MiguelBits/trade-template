interface PageContainerProps {
    children: React.ReactNode;
}

const PageContainer = ({ children }: PageContainerProps) => {
    return (
        <div className="min-h-screen w-full">
            <div className="container mx-auto px-4">{children}</div>
        </div>
    );
};

export default PageContainer;
