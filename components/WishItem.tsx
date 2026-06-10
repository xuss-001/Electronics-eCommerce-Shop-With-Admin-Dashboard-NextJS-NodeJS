"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useWishlistStore } from "@/app/_zustand/wishlistStore";
import { useSession } from "next-auth/react";
import apiClient from "@/lib/api";
import toast from "react-hot-toast";

interface WishItemProps {
  id: string;
  title: string;
  price: number;
  image: string;
  slug: string;
  stockAvailabillity: number;
}

const WishItem = ({
  id,
  title,
  price,
  image,
  slug,
  stockAvailabillity,
}: WishItemProps) => {
  const { removeFromWishlist } = useWishlistStore();
  const { data: session } = useSession();

  const handleRemove = async () => {
    removeFromWishlist(id);

    if (session?.user?.email) {
      try {
        const userRes = await apiClient.get(`/api/users/email/${session.user.email}`);
        if (userRes.ok) {
          const userData = await userRes.json();
          const wishlistRes = await apiClient.get(`/api/wishlist/${userData.id}`);
          if (wishlistRes.ok) {
            const wishlistItems = await wishlistRes.json();
            const match = wishlistItems.find(
              (item: any) => item?.productId === id || item?.product?.id === id
            );
            if (match?.id) {
              await apiClient.delete(`/api/wishlist/${match.id}`);
            }
          }
        }
      } catch {
        toast.error("Failed to remove from wishlist on server");
      }
    }
  };

  return (
    <tr>
      <td>
        <input type="checkbox" className="checkbox" />
      </td>
      <td>
        <div className="flex items-center gap-3 justify-center">
          <Image
            src={image ? `/${image}` : "/product_placeholder.jpg"}
            alt={title}
            width={50}
            height={50}
            className="w-auto h-auto rounded"
          />
        </div>
      </td>
      <td>
        <Link href={`/product/${slug}`} className="text-blue-600 hover:underline">
          {title}
        </Link>
      </td>
      <td>
        <span className={stockAvailabillity > 0 ? "text-green-600" : "text-red-600"}>
          {stockAvailabillity > 0 ? `In stock (${stockAvailabillity})` : "Out of stock"}
        </span>
      </td>
      <td>
        <button
          type="button"
          onClick={handleRemove}
          className="btn btn-ghost btn-xs text-red-600 hover:text-red-700"
        >
          Remove
        </button>
      </td>
    </tr>
  );
};

export default WishItem;
