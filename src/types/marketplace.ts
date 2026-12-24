export interface Product {
  _id: string;
  name: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  previewImages: string[];
  price: number;
  discountPrice?: number | null;
  tags: string[];
  fileType: string;
  fileSize: string;
  sellerId: string;
  sellerName: string;
  status: "pending" | "approved" | "rejected" | "archived";
  rejectionReason?: string | null;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  isActive: boolean;
}

export interface CreatorSummary {
  id: string;
  name: string;
  image?: string | null;
  bio?: string;
  isVerifiedSeller?: boolean;
  publishedCount: number;
  totalSales: number;
}

export interface ReviewItem {
  _id: string;
  productId: string;
  buyerId: string;
  buyerName: string;
  buyerImage?: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt?: string;
  productName?: string;
  productThumbnail?: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}
