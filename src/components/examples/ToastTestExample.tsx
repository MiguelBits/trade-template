"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

export default function ToastTestExample() {
    const { toast, successToast, errorToast, warningToast, loadingToast, infoToast, orangeToast } = useToast();

    const handleTestToasts = () => {
        // Test different toast variants
        successToast({
            title: "Success!",
            description: "Operation completed successfully.",
        });

        setTimeout(() => {
            errorToast({
                title: "Error!",
                description: "Something went wrong. Please try again.",
            });
        }, 1000);

        setTimeout(() => {
            warningToast({
                title: "Warning!",
                description: "Please check your input before proceeding.",
            });
        }, 2000);

        setTimeout(() => {
            loadingToast({
                title: "Loading...",
                description: "Please wait while we process your request.",
            });
        }, 3000);

        setTimeout(() => {
            infoToast({
                title: "Info",
                description: "Here's some helpful information for you.",
            });
        }, 4000);

        setTimeout(() => {
            orangeToast({
                title: "Orange Theme",
                description: "This uses your grey background with orange text and animated border!",
            });
        }, 5000);

        setTimeout(() => {
            toast({
                title: "Default Toast",
                description: "This is a default toast notification.",
            });
        }, 6000);
    };

    return (
        <div className="p-6 space-y-4">
            <h2 className="text-2xl font-bold">Toast Notification Test</h2>
            <p className="text-gray-600 dark:text-gray-400">Click the button below to test different toast notification variants.</p>

            <div className="space-y-2">
                <Button onClick={handleTestToasts} className="w-full">
                    Test All Toast Variants
                </Button>

                <div className="grid grid-cols-2 gap-2">
                    <Button
                        variant="outline"
                        onClick={() =>
                            successToast({
                                title: "Success",
                                description: "Operation completed successfully.",
                            })
                        }
                    >
                        Success Toast
                    </Button>

                    <Button
                        variant="outline"
                        onClick={() =>
                            errorToast({
                                title: "Error",
                                description: "Something went wrong.",
                            })
                        }
                    >
                        Error Toast
                    </Button>

                    <Button
                        variant="outline"
                        onClick={() =>
                            warningToast({
                                title: "Warning",
                                description: "Please check your input.",
                            })
                        }
                    >
                        Warning Toast
                    </Button>

                    <Button
                        variant="outline"
                        onClick={() =>
                            loadingToast({
                                title: "Loading",
                                description: "Please wait...",
                            })
                        }
                    >
                        Loading Toast
                    </Button>

                    <Button
                        variant="outline"
                        onClick={() =>
                            infoToast({
                                title: "Info",
                                description: "Here's some information.",
                            })
                        }
                    >
                        Info Toast
                    </Button>

                    <Button
                        variant="outline"
                        onClick={() =>
                            orangeToast({
                                title: "Orange Theme",
                                description: "Grey background with orange text and animated border!",
                            })
                        }
                    >
                        Orange Toast
                    </Button>

                    <Button
                        variant="outline"
                        onClick={() =>
                            toast({
                                title: "Default",
                                description: "Default toast notification.",
                            })
                        }
                    >
                        Default Toast
                    </Button>
                </div>
            </div>
        </div>
    );
}
