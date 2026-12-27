import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  LogOut,
  MessageSquare,
  Package,
  RefreshCw,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  listContactMessagesFromFirestore,
  listOrdersFromFirestore,
  seedCatalogProductsToFirestore,
  StoredContactTicket,
  updateContactStatusInFirestore,
  updateOrderStatusInFirestore,
} from '../services/firebaseDb';
import { OrderReceipt, OrderStatus } from '../types/store';

export const AccountDrawer: React.FC = () => {
  const {
    user,
    isAdmin,
    isAccountOpen,
    setIsAccountOpen,
    signInWithGoogle,
    signOutUser,
    products,
    recentOrders,
    wishlistCount,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<'orders' | 'tickets' | 'admin'>('orders');
  const [adminOrders, setAdminOrders] = useState<OrderReceipt[]>([]);
  const [tickets, setTickets] = useState<StoredContactTicket[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [syncingCatalog, setSyncingCatalog] = useState(false);

  const loadAccountData = async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const [fetchedOrders, fetchedTickets] = await Promise.all([
        listOrdersFromFirestore(user.uid, isAdmin),
        listContactMessagesFromFirestore(user.uid, isAdmin),
      ]);
      setAdminOrders(fetchedOrders);
      setTickets(fetchedTickets);
    } catch {
      showToast('Could not refresh saved account records.', 'error');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAccountOpen && user) {
      void loadAccountData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAccountOpen, user?.uid, isAdmin]);

  if (!isAccountOpen) return null;

  const displayedOrders = user
    ? adminOrders.length > 0
      ? adminOrders
      : recentOrders
    : recentOrders;

  const handleOrderStatusChange = async (
    orderNumber: string,
    status: OrderStatus
  ) => {
    try {
      await updateOrderStatusInFirestore(orderNumber, status);
      setAdminOrders((prev) =>
        prev.map((o) => (o.orderNumber === orderNumber ? { ...o, status } : o))
      );
      showToast(`Order ${orderNumber} updated.`, 'success');
    } catch {
      showToast('Failed to update order status.', 'error');
    }
  };

  const handleToggleTicketStatus = async (ticket: StoredContactTicket) => {
    const nextStatus = ticket.status === 'open' ? 'resolved' : 'open';
    try {
      await updateContactStatusInFirestore(ticket.ticketId, nextStatus);
      setTickets((prev) =>
        prev.map((t) =>
          t.ticketId === ticket.ticketId ? { ...t, status: nextStatus } : t
        )
      );
      showToast(`Ticket ${ticket.ticketId} marked ${nextStatus}.`, 'success');
    } catch {
      showToast('Failed to update ticket status.', 'error');
    }
  };

  const handleSyncCatalog = async () => {
    setSyncingCatalog(true);
    try {
      const count = await seedCatalogProductsToFirestore(products);
      showToast(`Synced ${count} products to Firestore.`, 'success');
    } catch {
      showToast('Unable to sync catalog to Firestore.', 'error');
    } finally {
      setSyncingCatalog(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Account and saved records"
    >
      <div className="absolute inset-0" onClick={() => setIsAccountOpen(false)} />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF8F3] h-full flex flex-col border-l border-[#E6E0D2] shadow-2xl">
        <div className="px-5 py-4 bg-white border-b border-[#E6E0D2] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <UserIcon className="w-5 h-5 text-[#133D2D]" />
            <h2 className="font-serif text-xl font-bold text-[#14261E]">
              {user ? 'My Account' : 'Sign In'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsAccountOpen(false)}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A655E] hover:bg-[#F3EFE4] hover:text-[#14261E] cursor-pointer"
            aria-label="Close account drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!user ? (
            <div className="bg-white border border-[#E6E0D2] rounded-2xl p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#133D2D]/10 text-[#133D2D] mx-auto flex items-center justify-center">
                <Database className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-serif text-lg font-bold text-[#14261E]">
                  Save Your Store Activity
                </h3>
                <p className="text-xs text-[#5A655E] leading-relaxed">
                  Sign in with Google to permanently sync your wishlist, order
                  history, newsletter preferences, and support inquiries across
                  devices.
                </p>
              </div>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="w-full py-3 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-sm font-semibold hover:bg-[#194E3A] transition-colors cursor-pointer"
              >
                Continue with Google
              </button>
            </div>
          ) : (
            <>
              {/* Profile Summary */}
              <div className="bg-white border border-[#E6E0D2] rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#14261E] truncate">
                    {user.displayName || 'Customer'}
                  </p>
                  <p className="text-xs text-[#5A655E] truncate">{user.email}</p>
                  <p className="text-[11px] text-[#133D2D] font-medium mt-0.5 flex items-center gap-1">
                    {isAdmin ? (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5 text-[#C99D44]" />
                        <span>Store Admin</span>
                      </>
                    ) : (
                      <span>{wishlistCount} saved wishlist items</span>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E6E0D2] text-xs font-semibold text-[#14261E] hover:bg-[#EFEADF] transition-colors shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

              {/* Tabs */}
              <div className="flex items-center gap-2 border-b border-[#E6E0D2] pb-3">
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    tab === 'orders'
                      ? 'bg-[#133D2D] text-white'
                      : 'text-[#3D4B43] hover:bg-[#EFEADF]'
                  }`}
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>Orders ({displayedOrders.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('tickets')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    tab === 'tickets'
                      ? 'bg-[#133D2D] text-white'
                      : 'text-[#3D4B43] hover:bg-[#EFEADF]'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Tickets ({tickets.length})</span>
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setTab('admin')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      tab === 'admin'
                        ? 'bg-[#133D2D] text-white'
                        : 'text-[#3D4B43] hover:bg-[#EFEADF]'
                    }`}
                  >
                    <Database className="w-3.5 h-3.5" />
                    <span>Database</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void loadAccountData()}
                  disabled={loadingData}
                  aria-label="Refresh saved records"
                  className="ml-auto p-1.5 rounded-lg text-[#5A655E] hover:bg-[#EFEADF] hover:text-[#14261E] cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`}
                  />
                </button>
              </div>

              {tab === 'orders' && (
                <div className="space-y-3">
                  {displayedOrders.length === 0 ? (
                    <p className="text-xs text-[#5A655E] bg-white border border-[#E6E0D2] rounded-xl p-5 text-center">
                      No orders saved to your account yet.
                    </p>
                  ) : (
                    displayedOrders.map((order) => (
                      <div
                        key={order.orderNumber}
                        className="bg-white border border-[#E6E0D2] rounded-xl p-4 space-y-2.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-serif text-sm font-bold text-[#14261E]">
                              #{order.orderNumber}
                            </p>
                            <p className="text-[#5A655E]">{order.customerName}</p>
                          </div>
                          <span className="font-bold tabular-nums text-[#14261E]">
                            ${order.total.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-[#5A655E]">{order.shippingAddress}</p>
                        {isAdmin ? (
                          <div className="pt-2 border-t border-[#F0ECE1] flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#5A655E]">
                              Status:
                            </span>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                void handleOrderStatusChange(
                                  order.orderNumber,
                                  e.target.value as OrderStatus
                                )
                              }
                              className="rounded-lg border border-[#E6E0D2] bg-[#FAF8F3] px-2.5 py-1.5 text-[11px] font-medium text-[#14261E] focus:outline-none focus:border-[#133D2D]"
                            >
                              {Object.values(OrderStatus).map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <p className="text-[11px] font-semibold text-[#133D2D] pt-1 border-t border-[#F0ECE1]">
                            {order.status}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'tickets' && (
                <div className="space-y-3">
                  {tickets.length === 0 ? (
                    <p className="text-xs text-[#5A655E] bg-white border border-[#E6E0D2] rounded-xl p-5 text-center">
                      No support messages submitted yet.
                    </p>
                  ) : (
                    tickets.map((t) => (
                      <div
                        key={t.ticketId}
                        className="bg-white border border-[#E6E0D2] rounded-xl p-4 space-y-2 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-[#14261E]">
                              {t.subject}
                            </p>
                            <p className="text-[#5A655E]">
                              {t.ticketId} · {t.name}
                            </p>
                          </div>
                          <span
                            className={`text-[11px] font-semibold capitalize ${
                              t.status === 'resolved'
                                ? 'text-[#133D2D]'
                                : 'text-amber-700'
                            }`}
                          >
                            {t.status}
                          </span>
                        </div>
                        <p className="text-[#4A5650] leading-relaxed">
                          {t.message}
                        </p>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => void handleToggleTicketStatus(t)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#133D2D] hover:underline pt-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              Mark as {t.status === 'open' ? 'Resolved' : 'Open'}
                            </span>
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'admin' && isAdmin && (
                <div className="bg-white border border-[#E6E0D2] rounded-xl p-5 space-y-4 text-xs">
                  <div className="space-y-1">
                    <h3 className="font-serif text-base font-bold text-[#14261E]">
                      Catalog Sync
                    </h3>
                    <p className="text-[#5A655E] leading-relaxed">
                      Publish your current {products.length} storefront products
                      to the Cloud Firestore <code className="font-mono">products</code>{' '}
                      collection.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSyncCatalog()}
                    disabled={syncingCatalog}
                    className="w-full py-2.5 rounded-lg bg-[#133D2D] text-[#FAF8F3] text-xs font-semibold hover:bg-[#194E3A] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {syncingCatalog
                      ? 'Syncing Catalog...'
                      : 'Sync Products to Firestore'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
};
