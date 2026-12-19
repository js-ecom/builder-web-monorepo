import { PrismaClient, PlanTier, OrderStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const project = await prisma.project.upsert({
    where: { slug: "pinet-genesis-store" },
    update: {},
    create: {
      name: "PiNet Genesis Storefront",
      slug: "pinet-genesis-store",
      ownerId: "merchant-genesis",
      planTier: PlanTier.PRO,
      astJson: [
        {
          id: "hero_seed_1",
          type: "hero",
          props: {
            headline: "PiNet Genesis Commerce Drop",
            subheadline: "Instant Pi SDK v2 payments and HMAC-signed Pi Ad coupons.",
            ctaLabel: "Shop with Pi",
          },
        },
        {
          id: "ad_seed_2",
          type: "pi_ad_banner",
          props: {
            slotType: "rewarded",
            discountPct: 10,
            headline: "Watch a Pi Ad to unlock 10% off your order",
            ctaLabel: "Claim 10% Off",
          },
        },
      ],
    },
  });

  const existingProducts = await prisma.product.count({
    where: { projectId: project.id },
  });

  let passProductId: string | null = null;

  if (existingProducts === 0) {
    const pass = await prisma.product.create({
      data: {
        projectId: project.id,
        title: "Genesis Pioneer Pass",
        description: "Digital storefront pass settled natively in Pi.",
        pricePi: "5.0000000",
        inventoryCount: 25,
      },
    });
    passProductId = pass.id;

    await prisma.product.create({
      data: {
        projectId: project.id,
        title: "Creator Edition Bundle",
        description: "Limited release bundle with atomic inventory control.",
        pricePi: "12.5000000",
        inventoryCount: 4,
      },
    });
  }

  await prisma.piOrder.upsert({
    where: { piPaymentId: "pi_seed_payment_001" },
    update: {},
    create: {
      projectId: project.id,
      productId: passProductId,
      piPaymentId: "pi_seed_payment_001",
      txid: "seed_tx_001_pi_testnet",
      amount: "4.5000000",
      discountPct: 10,
      couponCode: "PIAD-10-GENESIS",
      pioneerUid: "pioneer_demo_uid_01",
      pioneerUsername: "@pioneer_demo",
      status: OrderStatus.COMPLETED,
      completedAt: new Date(),
    },
  });

  console.log(`Seeded project "${project.slug}" (${project.id})`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


