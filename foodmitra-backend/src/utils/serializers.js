// Transforms Prisma records into the exact shapes the three frontends expect.

export const serializeOrder = (order) => {
  const restaurantName = order.Restaurant?.name || "";
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    items: (order.OrderItem || []).map((oi) => ({
      menuItem: {
        id: oi.productId,
        name: oi.Product?.name || oi.productName,
        description: oi.Product?.description || "",
        price: oi.price,
        category: oi.Product?.Category?.name || "",
        image: oi.Product?.image || "",
        calories: oi.Product?.calories || 0,
        rating: oi.Product?.rating || 4.3,
        isVeg: oi.Product?.isVeg ?? true,
      },
      quantity: oi.quantity,
      restaurantId: order.restaurantId,
      restaurantName,
    })),
    totalAmount: order.total,
    status: order.status,
    deliveryCoordinate: { x: order.deliveryCoordX, y: order.deliveryCoordY },
    driverName: order.driverName || "Rider Assigned Soon",
    driverPhone: order.driverPhone || "",
    createdAt: order.createdAt,
    restaurantId: order.restaurantId,
    restaurantName,
    promoCode: order.promoCode || undefined,
    discountAmount: order.discount || 0,
    rating: order.rating || undefined,
    feedback: order.feedback || undefined,
    cancellationReason: order.cancellationReason || undefined,
  };
};

// Group-ordering: shapes a GroupOrder (with Member -> Item -> Product
// included) into the room snapshot the shared-cart UI needs — per-member
// sub-carts, running totals, and enough info to render "who added what".
export const serializeGroupOrder = (groupOrder) => {
  const members = (groupOrder.Member || [])
    .filter((m) => !m.leftAt)
    .map((member) => {
      const items = (member.Item || []).map((item) => ({
        id: item.id,
        productId: item.productId,
        name: item.Product?.name || "",
        image: item.Product?.image || "",
        isVeg: item.Product?.isVeg ?? true,
        quantity: item.quantity,
        price: item.priceAtAdd,
        subtotal: item.priceAtAdd * item.quantity,
      }));
      const subtotal = items.reduce((sum, it) => sum + it.subtotal, 0);
      return {
        id: member.id,
        customerId: member.customerId,
        name: member.displayName,
        role: member.role,
        isGuest: !member.customerId,
        joinedAt: member.joinedAt,
        items,
        itemCount: items.reduce((sum, it) => sum + it.quantity, 0),
        subtotal,
      };
    });

  const subtotal = members.reduce((sum, m) => sum + m.subtotal, 0);

  const payments = (groupOrder.Payment || []).map((p) => ({
    id: p.id,
    payerCustomerId: p.payerCustomerId || undefined,
    payerName: p.payerName,
    amount: p.amount,
    paymentStatus: p.paymentStatus,
    transactionId: p.transactionId,
  }));

  return {
    id: groupOrder.id,
    roomCode: groupOrder.roomCode,
    status: groupOrder.status,
    restaurantId: groupOrder.restaurantId,
    restaurantName: groupOrder.Restaurant?.name || "",
    hostCustomerId: groupOrder.hostCustomerId,
    orderId: groupOrder.orderId || undefined,
    promoCode: groupOrder.promoCode || undefined,
    notes: groupOrder.notes || undefined,
    createdAt: groupOrder.createdAt,
    lockedAt: groupOrder.lockedAt || undefined,
    checkedOutAt: groupOrder.checkedOutAt || undefined,
    members,
    memberCount: members.length,
    subtotal,
    // Only non-empty once checked out — lets every member (not just the
    // host) see and pay their own split share.
    payments,
  };
};

export const serializeRestaurant = (restaurant) => {
  return {
    id: restaurant.id,
    name: restaurant.name,
    cuisine: restaurant.cuisine,
    image: restaurant.image || restaurant.logo || "",
    rating: restaurant.rating,
    deliveryTime: restaurant.deliveryTime,
    priceForTwo: restaurant.priceForTwo,
    discount: restaurant.discountLabel || "",
    freeDelivery: restaurant.freeDelivery,
    menu: (restaurant.Category || []).flatMap((cat) =>
      (cat.Product || []).map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description || "",
        price: p.price,
        category: cat.name,
        image: p.image || "",
        calories: p.calories || 0,
        rating: p.rating,
        isVeg: p.isVeg,
      }))
    ),
  };
};
