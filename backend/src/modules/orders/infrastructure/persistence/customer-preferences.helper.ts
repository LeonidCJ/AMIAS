import { PrismaService } from '../../../../prisma/prisma.service';
import { CustomerPreferencesUpdateInput } from '../../domain/order.repository';

export async function findCustomerProfileAndOrdersQuery(
  prisma: PrismaService,
  identifier: string,
): Promise<{
  user: any | null;
  orders: any[];
  phoneFilter: string;
}> {
  const cleanId = identifier.trim();
  const user = await prisma.user.findFirst({
    where: { OR: [{ id: cleanId }, { customerPhone: cleanId }, { email: cleanId }] },
    include: { preferredCut: true, preferredSize: true },
  });

  const phoneFilter = user?.customerPhone || cleanId;
  const userIdFilter = user?.id;

  // Aislamiento estricto por usuario: nunca mezclar órdenes de otro userId ni por teléfono compartido
  const orders = await prisma.order.findMany({
    where: userIdFilter
      ? { userId: userIdFilter }
      : { customerPhone: phoneFilter, userId: null },
    include: {
      items: {
        include: {
          product: { include: { concertEvent: true, cut: true, color: true } },
          cut: true,
          size: true,
          color: true,
        },
      },
      paymentReceipt: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return { user, orders, phoneFilter };
}

export async function updateCustomerPreferencesQuery(
  prisma: PrismaService,
  identifier: string,
  dto: CustomerPreferencesUpdateInput,
): Promise<any | null> {
  const cleanId = identifier.trim();
  const user = await prisma.user.findFirst({
    where: { OR: [{ id: cleanId }, { customerPhone: cleanId }, { email: cleanId }] },
  });

  if (!user) return null;

  return prisma.user.update({
    where: { id: user.id },
    data: {
      ...(dto.customerName !== undefined && dto.customerName.trim()
        ? { customerName: dto.customerName.trim() }
        : {}),
      ...(dto.alias !== undefined
        ? { alias: dto.alias.trim().slice(0, 16) || null }
        : {}),
      ...(dto.customerPhone !== undefined
        ? { customerPhone: dto.customerPhone.trim() }
        : {}),
      ...(dto.preferredCutId ? { preferredCutId: dto.preferredCutId } : {}),
      ...(dto.preferredSizeId ? { preferredSizeId: dto.preferredSizeId } : {}),
      ...(dto.deliveryMode ? { deliveryMode: dto.deliveryMode } : {}),
      ...(dto.deliveryAddress !== undefined ? { deliveryAddress: dto.deliveryAddress.trim() } : {}),
      ...(dto.deliveryDistrict !== undefined ? { deliveryDistrict: dto.deliveryDistrict.trim() } : {}),
      ...(dto.deliveryReference !== undefined ? { deliveryReference: dto.deliveryReference.trim() } : {}),
      ...(dto.recipientDni !== undefined ? { recipientDni: dto.recipientDni.trim() } : {}),
      ...(dto.recipientFullName !== undefined ? { recipientFullName: dto.recipientFullName.trim() } : {}),
      ...(dto.recipientPhone !== undefined ? { recipientPhone: dto.recipientPhone.trim() } : {}),
      ...(dto.shalomAgencyAddress !== undefined
        ? { shalomAgencyAddress: dto.shalomAgencyAddress.trim() }
        : {}),
    },
    include: { preferredCut: true, preferredSize: true },
  });
}
