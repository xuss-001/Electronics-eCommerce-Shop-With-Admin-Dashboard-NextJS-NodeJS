'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useNotifications } from '@/hooks/useNotifications';
import { NotificationType, NotificationFilters } from '@/types/notification';
import NotificationCard from '@/components/NotificationCard';
import { useNotificationStore } from '@/app/_zustand/notificationStore';
import { 
  FaSearch, 
  FaFilter, 
  FaCheckCircle, 
  FaTrash, 
  FaSpinner,
  FaBell 
} from 'react-icons/fa';

const DEFAULT_FILTERS: NotificationFilters = {
  page: 1,
  limit: 10,
  sortBy: 'createdAt',
  sortOrder: 'desc'
};

const buildFiltersFromUrl = (searchParams: URLSearchParams): NotificationFilters => {
  const filters: NotificationFilters = { ...DEFAULT_FILTERS };

  const search = searchParams.get('search');
  if (search) filters.search = search;

  const type = searchParams.get('type') as NotificationType | null;
  if (type) filters.type = type;

  const isRead = searchParams.get('isRead');
  if (isRead === 'true') filters.isRead = true;
  if (isRead === 'false') filters.isRead = false;

  const page = searchParams.get('page');
  if (page) filters.page = Number(page);

  const limit = searchParams.get('limit');
  if (limit) filters.limit = Number(limit);

  return filters;
};

const buildUrlFromFilters = (newFilters: NotificationFilters): string => {
  const params = new URLSearchParams();

  if (newFilters.search) params.set('search', newFilters.search);
  if (newFilters.type) params.set('type', newFilters.type);
  if (newFilters.isRead !== undefined) params.set('isRead', String(newFilters.isRead));
  params.set('page', String(newFilters.page ?? 1));
  params.set('limit', String(newFilters.limit ?? 10));
  params.set('sortBy', newFilters.sortBy ?? 'createdAt');
  params.set('sortOrder', newFilters.sortOrder ?? 'desc');

  return params.toString();
};

const NotificationsPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const {
    notifications,
    total,
    page,
    totalPages,
    loading,
    error,
    selectedIds,
    filters,
    fetchNotifications,
    appendMoreNotifications,
    markSelectedAsRead,
    deleteSelectedNotifications,
    markNotificationAsRead,
    deleteNotificationById,
    clearAll
  } = useNotifications();

  const { toggleSelection, selectAll, clearSelection, setFilters } = useNotificationStore();

  const urlFilters = buildFiltersFromUrl(searchParams);
  const lastFetchedRef = useRef<string>('');
  const prevSessionEmailRef = useRef<string | undefined>(session?.user?.email);

  const [searchTerm, setSearchTerm] = useState(urlFilters.search || '');
  const [selectedType, setSelectedType] = useState<string>(urlFilters.type || 'all');
  const [selectedStatus, setSelectedStatus] = useState<string>(
    urlFilters.isRead === undefined ? 'all' : urlFilters.isRead ? 'read' : 'unread'
  );

  useEffect(() => {
    const currentEmail = session?.user?.email;
    const prevEmail = prevSessionEmailRef.current;

    if (prevEmail !== undefined && currentEmail !== prevEmail) {
      clearAll();
      lastFetchedRef.current = '';
      const defaultQuery = buildUrlFromFilters(DEFAULT_FILTERS);
      router.replace(`${pathname}?${defaultQuery}`);
    }

    prevSessionEmailRef.current = currentEmail;
  }, [session, clearAll, pathname, router]);

  useEffect(() => {
    setFilters(urlFilters);

    setSearchTerm(prev => prev !== (urlFilters.search || '') ? (urlFilters.search || '') : prev);
    setSelectedType(prev => prev !== (urlFilters.type || 'all') ? (urlFilters.type || 'all') : prev);
    setSelectedStatus(prev => {
      const expected = urlFilters.isRead === undefined ? 'all' : urlFilters.isRead ? 'read' : 'unread';
      return prev !== expected ? expected : prev;
    });

    const urlKey = buildUrlFromFilters(urlFilters);
    if (lastFetchedRef.current !== urlKey) {
      lastFetchedRef.current = urlKey;
      if (session) {
        fetchNotifications(urlFilters);
      }
    }
  }, [urlFilters, session]);

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      router.push('/login');
      return;
    }
  }, [session, status, router]);

  const navigateWithFilters = useCallback((newFilters: NotificationFilters) => {
    const query = buildUrlFromFilters(newFilters);
    router.replace(`${pathname}?${query}`);
  }, [pathname, router]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const newFilters: NotificationFilters = {
      ...filters,
      search: searchTerm || undefined,
      page: 1
    };
    navigateWithFilters(newFilters);
  };

  const handleTypeFilter = (type: string) => {
    setSelectedType(type);
    const newFilters: NotificationFilters = {
      ...filters,
      type: type === 'all' ? undefined : type as NotificationType,
      page: 1
    };
    navigateWithFilters(newFilters);
  };

  const handleStatusFilter = (status: string) => {
    setSelectedStatus(status);
    const newFilters: NotificationFilters = {
      ...filters,
      isRead: status === 'all' ? undefined : status === 'read',
      page: 1
    };
    navigateWithFilters(newFilters);
  };

  const handleBulkMarkAsRead = async () => {
    if (selectedIds.length > 0) {
      await markSelectedAsRead();
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length > 0 && confirm(`Are you sure you want to delete ${selectedIds.length} notification(s)?`)) {
      await deleteSelectedNotifications();
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === notifications.length) {
      clearSelection();
    } else {
      selectAll();
    }
  };

  const handleClearFilters = () => {
    navigateWithFilters(DEFAULT_FILTERS);
  };

  const handleLoadMore = async () => {
    if (page < totalPages) {
      const newFilters = { ...filters, page: page + 1 };
      lastFetchedRef.current = buildUrlFromFilters(newFilters);
      await appendMoreNotifications(newFilters);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <FaSpinner className="animate-spin text-4xl text-blue-500" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <FaBell className="text-2xl text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Notification Center</h1>
          </div>
          <p className="text-gray-600">
            Manage and view all your notifications in one place
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search notifications..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
              >
                Search
              </button>
            </div>
          </form>

          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center space-x-2">
              <FaFilter className="text-gray-400" />
              <span className="text-sm font-medium text-gray-700">Filters:</span>
            </div>

            <select
              value={selectedType}
              onChange={(e) => handleTypeFilter(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="all">All Types</option>
              <option value={NotificationType.ORDER_UPDATE}>Order Updates</option>
              <option value={NotificationType.PAYMENT_STATUS}>Payment Status</option>
              <option value={NotificationType.PROMOTION}>Promotions</option>
              <option value={NotificationType.SYSTEM_ALERT}>System Alerts</option>
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => handleStatusFilter(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="all">All Status</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
            </select>

            <button
              onClick={handleClearFilters}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 underline"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-700">
                {selectedIds.length} notification(s) selected
              </span>
              <div className="flex space-x-3">
                <button
                  onClick={handleBulkMarkAsRead}
                  className="inline-flex items-center px-3 py-1 text-sm font-medium text-blue-600 bg-white border border-blue-300 rounded-md hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                >
                  <FaCheckCircle className="w-4 h-4 mr-1" />
                  Mark as Read
                </button>
                <button
                  onClick={handleBulkDelete}
                  className="inline-flex items-center px-3 py-1 text-sm font-medium text-red-600 bg-white border border-red-300 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
                >
                  <FaTrash className="w-4 h-4 mr-1" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {notifications.length > 0 && (
          <div className="mb-4">
            <label className="flex items-center space-x-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={selectedIds.length === notifications.length && notifications.length > 0}
                onChange={handleSelectAll}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
              />
              <span>Select all notifications</span>
            </label>
          </div>
        )}

        <div className="space-y-4">
          {loading && notifications.length === 0 ? (
            <div className="text-center py-12">
              <FaSpinner className="animate-spin text-3xl text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Loading notifications...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="text-red-500 mb-4">
                <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-red-600 font-medium mb-2">Error loading notifications</p>
              <p className="text-gray-500 mb-4">{error}</p>
              <button
                onClick={() => fetchNotifications(filters)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Try Again
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-12">
              <FaBell className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications found</h3>
              <p className="text-gray-500">
                {Object.keys(filters).some(key => filters[key as keyof typeof filters] !== undefined && key !== 'page' && key !== 'limit' && key !== 'sortBy' && key !== 'sortOrder')
                  ? "Try adjusting your filters to see more notifications."
                  : "You don't have any notifications yet."}
              </p>
            </div>
          ) : (
            <>
              {notifications.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                  isSelected={selectedIds.includes(notification.id)}
                  onToggleSelect={toggleSelection}
                  onMarkAsRead={markNotificationAsRead}
                  onDelete={async (id) => {
                    if (confirm('Are you sure you want to delete this notification?')) {
                      await deleteNotificationById(id);
                    }
                  }}
                />
              ))}

              {page < totalPages && (
                <div className="text-center pt-6">
                  <button
                    onClick={handleLoadMore}
                    disabled={loading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin inline mr-2" />
                        Loading...
                      </>
                    ) : (
                      'Load More'
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {total > 0 && (
          <div className="mt-8 text-center text-sm text-gray-500">
            Showing {notifications.length} of {total} notification{total !== 1 ? 's' : ''}
            {page < totalPages && ` (Page ${page} of ${totalPages})`}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
