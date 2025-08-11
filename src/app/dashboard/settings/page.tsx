import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { friends, categories, cards } from "@/lib/data";
import { MoreHorizontal, PlusCircle, User, Tag, CreditCard } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export default function SettingsPage() {
    return (
        <div className="flex flex-col gap-8">
            <PageHeader title="Settings" description="Manage your application settings." />
            <Tabs defaultValue="friends">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="friends"><User className="mr-2 h-4 w-4" />Friends</TabsTrigger>
                    <TabsTrigger value="categories"><Tag className="mr-2 h-4 w-4" />Categories</TabsTrigger>
                    <TabsTrigger value="cards"><CreditCard className="mr-2 h-4 w-4" />Cards</TabsTrigger>
                </TabsList>
                <TabsContent value="friends">
                    <Card>
                        <CardHeader>
                            <CardTitle>Friends</CardTitle>
                            <CardDescription>Manage your friends list for splitting expenses.</CardDescription>
                            <div className="pt-2">
                                <Button size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Friend</Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                             <Table>
                                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {friends.map(friend => (
                                        <TableRow key={friend.id}>
                                            <TableCell className="font-medium">{friend.name}</TableCell>
                                            <TableCell>{friend.email}</TableCell>
                                            <TableCell className="text-right">
                                                 <DropdownMenu>
                                                    <DropdownMenuTrigger asChild><Button size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                                    <DropdownMenuContent><DropdownMenuItem>Edit</DropdownMenuItem><DropdownMenuItem>Delete</DropdownMenuItem></DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="categories">
                    <Card>
                        <CardHeader>
                            <CardTitle>Categories</CardTitle>
                            <CardDescription>Manage your expense and income categories.</CardDescription>
                            <div className="pt-2">
                                <Button size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Category</Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {categories.map(cat => (
                                        <TableRow key={cat.id}>
                                            <TableCell className="font-medium">{cat.name}</TableCell>
                                            <TableCell><Badge variant={cat.type === 'expense' ? 'destructive' : 'default'} className={cat.type === 'income' ? 'bg-green-700' : ''}>{cat.type}</Badge></TableCell>
                                            <TableCell className="text-right">
                                                 <DropdownMenu>
                                                    <DropdownMenuTrigger asChild><Button size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                                    <DropdownMenuContent><DropdownMenuItem>Edit</DropdownMenuItem><DropdownMenuItem>Delete</DropdownMenuItem></DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="cards">
                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Cards</CardTitle>
                            <CardDescription>Manage your credit and debit cards.</CardDescription>
                            <div className="pt-2">
                                <Button size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Card</Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                             <Table>
                                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Provider</TableHead><TableHead>Last 4 Digits</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {cards.map(card => (
                                        <TableRow key={card.id}>
                                            <TableCell className="font-medium">{card.name}</TableCell>
                                            <TableCell className="capitalize">{card.provider}</TableCell>
                                            <TableCell>**** {card.last4}</TableCell>
                                            <TableCell className="text-right">
                                                 <DropdownMenu>
                                                    <DropdownMenuTrigger asChild><Button size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                                    <DropdownMenuContent><DropdownMenuItem>Edit</DropdownMenuItem><DropdownMenuItem>Delete</DropdownMenuItem></DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
