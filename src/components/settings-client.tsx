
'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoreHorizontal, PlusCircle, User, Tag, CreditCard } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useState, useMemo } from "react";
import type { Friend, Category, Card as CardType } from "@/lib/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FriendForm } from "@/components/friend-form";
import { CategoryForm } from "@/components/category-form";
import { CardForm } from "@/components/card-form";
import { DeleteDialog } from "@/components/delete-dialog";
import { DataTablePagination } from "./data-table-pagination";


type DialogState<T> = {
    isOpen: boolean;
    item?: T;
}

type SettingsClientProps = {
    friends: Friend[];
    categories: Category[];
    cards: CardType[];
}

const ITEMS_PER_PAGE = 10;

export function SettingsClient({ friends, categories, cards }: SettingsClientProps) {
    const [friendDialog, setFriendDialog] = useState<DialogState<Friend>>({ isOpen: false });
    const [categoryDialog, setCategoryDialog] = useState<DialogState<Category>>({ isOpen: false });
    const [cardDialog, setCardDialog] = useState<DialogState<CardType>>({ isOpen: false });

    const [friendsPage, setFriendsPage] = useState(1);
    const [categoriesPage, setCategoriesPage] = useState(1);
    const [cardsPage, setCardsPage] = useState(1);

    const paginatedFriends = useMemo(() => {
        const startIndex = (friendsPage - 1) * ITEMS_PER_PAGE;
        return friends.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [friends, friendsPage]);
    const friendsTotalPages = Math.ceil(friends.length / ITEMS_PER_PAGE);

    const paginatedCategories = useMemo(() => {
        const startIndex = (categoriesPage - 1) * ITEMS_PER_PAGE;
        return categories.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [categories, categoriesPage]);
    const categoriesTotalPages = Math.ceil(categories.length / ITEMS_PER_PAGE);
    
    const paginatedCards = useMemo(() => {
        const startIndex = (cardsPage - 1) * ITEMS_PER_PAGE;
        return cards.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [cards, cardsPage]);
    const cardsTotalPages = Math.ceil(cards.length / ITEMS_PER_PAGE);

    return (
        <Tabs defaultValue="friends">
            <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="friends"><User className="mr-2 h-4 w-4" />Friends</TabsTrigger>
                <TabsTrigger value="categories"><Tag className="mr-2 h-4 w-4" />Categories</TabsTrigger>
                <TabsTrigger value="cards"><CreditCard className="mr-2 h-4 w-4" />Cards</TabsTrigger>
            </TabsList>

            {/* Friends Tab */}
            <TabsContent value="friends">
                <Card>
                    <CardHeader>
                        <CardTitle>Friends</CardTitle>
                        <CardDescription>Manage your friends list for splitting expenses.</CardDescription>
                        <div className="pt-2">
                            <Dialog open={friendDialog.isOpen} onOpenChange={(open) => setFriendDialog({ isOpen: open })}>
                                <DialogTrigger asChild>
                                    <Button size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Friend</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>{friendDialog.item ? 'Edit Friend' : 'Add Friend'}</DialogTitle>
                                    </DialogHeader>
                                    <FriendForm friend={friendDialog.item} onFinished={() => setFriendDialog({ isOpen: false })} />
                                </DialogContent>
                            </Dialog>
                        </div>
                    </CardHeader>
                    <CardContent>
                            <Table>
                            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
                            <TableBody>
                                {paginatedFriends.map(friend => (
                                    <TableRow key={friend.id}>
                                        <TableCell className="font-medium">{friend.name}</TableCell>
                                        <TableCell>{friend.email}</TableCell>
                                        <TableCell className="text-right">
                                                <DropdownMenu>
                                                <DropdownMenuTrigger asChild><Button size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                                <DropdownMenuContent>
                                                    <DropdownMenuItem onSelect={() => setFriendDialog({ isOpen: true, item: friend })}>Edit</DropdownMenuItem>
                                                    <DeleteDialog itemType="friend" itemId={friend.id} itemName={friend.name} />
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                    <DataTablePagination currentPage={friendsPage} totalPages={friendsTotalPages} onPageChange={setFriendsPage} />
                </Card>
            </TabsContent>

            {/* Categories Tab */}
            <TabsContent value="categories">
                <Card>
                    <CardHeader>
                        <CardTitle>Categories</CardTitle>
                        <CardDescription>Manage your expense and income categories.</CardDescription>
                            <div className="pt-2">
                            <Dialog open={categoryDialog.isOpen} onOpenChange={(open) => setCategoryDialog({ isOpen: open })}>
                                <DialogTrigger asChild>
                                    <Button size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Category</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>{categoryDialog.item ? 'Edit Category' : 'Add Category'}</DialogTitle>
                                    </DialogHeader>
                                    <CategoryForm category={categoryDialog.item} onFinished={() => setCategoryDialog({ isOpen: false })} />
                                </DialogContent>
                            </Dialog>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
                            <TableBody>
                                {paginatedCategories.map(cat => (
                                    <TableRow key={cat.id}>
                                        <TableCell className="font-medium">{cat.name}</TableCell>
                                        <TableCell><Badge variant={cat.type === 'expense' ? 'destructive' : 'default'} className={cat.type === 'income' ? 'bg-green-700' : ''}>{cat.type}</Badge></TableCell>
                                        <TableCell className="text-right">
                                                <DropdownMenu>
                                                <DropdownMenuTrigger asChild><Button size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                                    <DropdownMenuContent>
                                                    <DropdownMenuItem onSelect={() => setCategoryDialog({ isOpen: true, item: cat })}>Edit</DropdownMenuItem>
                                                    <DeleteDialog itemType="category" itemId={cat.id} itemName={cat.name} />
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                     <DataTablePagination currentPage={categoriesPage} totalPages={categoriesTotalPages} onPageChange={setCategoriesPage} />
                </Card>
            </TabsContent>

            {/* Cards Tab */}
            <TabsContent value="cards">
                <Card>
                    <CardHeader>
                        <CardTitle>Payment Cards</CardTitle>
                        <CardDescription>Manage your credit and debit cards.</CardDescription>
                        <div className="pt-2">
                            <Dialog open={cardDialog.isOpen} onOpenChange={(open) => setCardDialog({ isOpen: open })}>
                                <DialogTrigger asChild>
                                    <Button size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Card</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>{cardDialog.item ? 'Edit Card' : 'Add Card'}</DialogTitle>
                                    </DialogHeader>
                                    <CardForm card={cardDialog.item} onFinished={() => setCardDialog({ isOpen: false })} />
                                </DialogContent>
                            </Dialog>
                        </div>
                    </CardHeader>
                    <CardContent>
                            <Table>
                            <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Provider</TableHead><TableHead>Last 4 Digits</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
                            <TableBody>
                                {paginatedCards.map(card => (
                                    <TableRow key={card.id}>
                                        <TableCell className="font-medium">{card.name}</TableCell>
                                        <TableCell className="capitalize">{card.provider}</TableCell>
                                        <TableCell>**** {card.last4}</TableCell>
                                        <TableCell className="text-right">
                                                <DropdownMenu>
                                                <DropdownMenuTrigger asChild><Button size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                                <DropdownMenuContent>
                                                    <DropdownMenuItem onSelect={() => setCardDialog({ isOpen: true, item: card })}>Edit</DropdownMenuItem>
                                                    <DeleteDialog itemType="card" itemId={card.id} itemName={card.name} />
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                    <DataTablePagination currentPage={cardsPage} totalPages={cardsTotalPages} onPageChange={setCardsPage} />
                </Card>
            </TabsContent>
        </Tabs>
    );
}
