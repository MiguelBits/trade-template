import React, { useState } from "react";
import { Address } from "viem";
import { useBlacklistAdvanced, BlacklistEntry } from "@/hooks/blacklist/useBlacklistAdvanced";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Trash2, Plus, AlertTriangle, Info } from "lucide-react";
import { formatAddress } from "@/utils/common/formatAddress";

interface BlacklistManagerProps {
    isOpen: boolean;
    onClose: () => void;
}

export const BlacklistManager: React.FC<BlacklistManagerProps> = ({ isOpen, onClose }) => {
    const { getBlacklistedPools, getBlacklistedTokens, addToBlacklist, removeFromBlacklist, getBlacklistEntry, isLoading, error } =
        useBlacklistAdvanced();

    const [newAddress, setNewAddress] = useState("");
    const [newReason, setNewReason] = useState("");
    const [newCategory, setNewCategory] = useState<"pool" | "token">("token");
    const [newSeverity, setNewSeverity] = useState<BlacklistEntry["severity"]>("medium");
    const [newExpiresAt, setNewExpiresAt] = useState("");

    const blacklistedPools = getBlacklistedPools();
    const blacklistedTokens = getBlacklistedTokens();

    const handleAddToBlacklist = () => {
        if (!newAddress || !newReason) return;

        try {
            // Validate address format
            if (!/^0x[a-fA-F0-9]{40}$/.test(newAddress)) {
                alert("Invalid address format");
                return;
            }

            addToBlacklist({
                address: newAddress as Address,
                reason: newReason,
                category: newCategory,
                severity: newSeverity,
                expiresAt: newExpiresAt ? new Date(newExpiresAt) : undefined,
            });

            // Reset form
            setNewAddress("");
            setNewReason("");
            setNewCategory("token");
            setNewSeverity("medium");
            setNewExpiresAt("");
        } catch (error) {
            console.error("Error adding to blacklist:", error);
            alert("Failed to add to blacklist");
        }
    };

    const handleRemoveFromBlacklist = (address: Address) => {
        if (confirm("Are you sure you want to remove this address from the blacklist?")) {
            removeFromBlacklist(address);
        }
    };

    const getSeverityColor = (severity: BlacklistEntry["severity"]) => {
        switch (severity) {
            case "low":
                return "bg-blue-100 text-blue-800";
            case "medium":
                return "bg-yellow-100 text-yellow-800";
            case "high":
                return "bg-orange-100 text-orange-800";
            case "critical":
                return "bg-red-100 text-red-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Blacklist Manager</h2>
                    <Button onClick={onClose} variant="outline">
                        Close
                    </Button>
                </div>

                {error && (
                    <Alert className="mb-4">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="add">Add Entry</TabsTrigger>
                        <TabsTrigger value="manage">Manage</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Info className="h-5 w-5" />
                                        Blacklisted Pools ({blacklistedPools.length})
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {blacklistedPools.length === 0 ? (
                                        <p className="text-gray-500">No blacklisted pools</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {blacklistedPools.slice(0, 5).map((entry) => (
                                                <div key={entry.address} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                                    <div>
                                                        <p className="font-mono text-sm">{formatAddress(entry.address)}</p>
                                                        <p className="text-xs text-gray-600">{entry.reason}</p>
                                                    </div>
                                                    <Badge className={getSeverityColor(entry.severity)}>{entry.severity}</Badge>
                                                </div>
                                            ))}
                                            {blacklistedPools.length > 5 && (
                                                <p className="text-sm text-gray-500">... and {blacklistedPools.length - 5} more</p>
                                            )}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Info className="h-5 w-5" />
                                        Blacklisted Tokens ({blacklistedTokens.length})
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {blacklistedTokens.length === 0 ? (
                                        <p className="text-gray-500">No blacklisted tokens</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {blacklistedTokens.slice(0, 5).map((entry) => (
                                                <div key={entry.address} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                                    <div>
                                                        <p className="font-mono text-sm">{formatAddress(entry.address)}</p>
                                                        <p className="text-xs text-gray-600">{entry.reason}</p>
                                                    </div>
                                                    <Badge className={getSeverityColor(entry.severity)}>{entry.severity}</Badge>
                                                </div>
                                            ))}
                                            {blacklistedTokens.length > 5 && (
                                                <p className="text-sm text-gray-500">... and {blacklistedTokens.length - 5} more</p>
                                            )}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="add" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Add New Blacklist Entry</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Address</label>
                                    <Input placeholder="0x..." value={newAddress} onChange={(e) => setNewAddress(e.target.value)} />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">Category</label>
                                    <Select value={newCategory} onValueChange={(value: "pool" | "token") => setNewCategory(value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pool">Pool</SelectItem>
                                            <SelectItem value="token">Token</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">Reason</label>
                                    <Textarea
                                        placeholder="Why is this address being blacklisted?"
                                        value={newReason}
                                        onChange={(e) => setNewReason(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">Severity</label>
                                    <Select value={newSeverity} onValueChange={(value: BlacklistEntry["severity"]) => setNewSeverity(value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="low">Low</SelectItem>
                                            <SelectItem value="medium">Medium</SelectItem>
                                            <SelectItem value="high">High</SelectItem>
                                            <SelectItem value="critical">Critical</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">Expires At (Optional)</label>
                                    <Input type="datetime-local" value={newExpiresAt} onChange={(e) => setNewExpiresAt(e.target.value)} />
                                </div>

                                <Button onClick={handleAddToBlacklist} disabled={!newAddress || !newReason || isLoading} className="w-full">
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add to Blacklist
                                </Button>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="manage" className="space-y-4">
                        <Tabs defaultValue="pools" className="w-full">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="pools">Pools ({blacklistedPools.length})</TabsTrigger>
                                <TabsTrigger value="tokens">Tokens ({blacklistedTokens.length})</TabsTrigger>
                            </TabsList>

                            <TabsContent value="pools">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Blacklisted Pools</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {blacklistedPools.length === 0 ? (
                                            <p className="text-gray-500">No blacklisted pools</p>
                                        ) : (
                                            <div className="space-y-2">
                                                {blacklistedPools.map((entry) => (
                                                    <div key={entry.address} className="flex items-center justify-between p-3 border rounded">
                                                        <div className="flex-1">
                                                            <p className="font-mono text-sm font-medium">{formatAddress(entry.address)}</p>
                                                            <p className="text-sm text-gray-600">{entry.reason}</p>
                                                            <p className="text-xs text-gray-500">
                                                                Added: {entry.addedAt.toLocaleDateString()}
                                                                {entry.expiresAt && ` | Expires: ${entry.expiresAt.toLocaleDateString()}`}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Badge className={getSeverityColor(entry.severity)}>{entry.severity}</Badge>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleRemoveFromBlacklist(entry.address)}
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="tokens">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Blacklisted Tokens</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {blacklistedTokens.length === 0 ? (
                                            <p className="text-gray-500">No blacklisted tokens</p>
                                        ) : (
                                            <div className="space-y-2">
                                                {blacklistedTokens.map((entry) => (
                                                    <div key={entry.address} className="flex items-center justify-between p-3 border rounded">
                                                        <div className="flex-1">
                                                            <p className="font-mono text-sm font-medium">{formatAddress(entry.address)}</p>
                                                            <p className="text-sm text-gray-600">{entry.reason}</p>
                                                            <p className="text-xs text-gray-500">
                                                                Added: {entry.addedAt.toLocaleDateString()}
                                                                {entry.expiresAt && ` | Expires: ${entry.expiresAt.toLocaleDateString()}`}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Badge className={getSeverityColor(entry.severity)}>{entry.severity}</Badge>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleRemoveFromBlacklist(entry.address)}
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
};
