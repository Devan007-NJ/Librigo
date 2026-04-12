const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({});

function generateSeats(roomId, rows, cols, zone, floor, occupied, reserved, maintenance) {
  const seats = [];
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const id = `${roomId}-${r}${String.fromCharCode(64 + c)}`;
      const status = maintenance.includes(id) ? "MAINTENANCE"
                   : occupied.includes(id) ? "OCCUPIED"
                   : reserved.includes(id) ? "RESERVED"
                   : "AVAILABLE";
      seats.push({ id, zone, floor, status });
    }
  }
  return seats;
}

async function main() {
  console.log('Seeding 98 seats...');

  const room1 = generateSeats(
    "R1", 6, 8, "Room 1 · Ground Floor (A/C)", 1,
    ["R1-1B","R1-1D","R1-1F","R1-2A","R1-2C","R1-2E","R1-2G","R1-3B","R1-3D","R1-3F","R1-4A","R1-4C","R1-4G","R1-4H","R1-5C","R1-5E","R1-6B","R1-6D","R1-6F"],
    ["R1-1G","R1-3A","R1-5A","R1-5G"],
    ["R1-6H"]
  );

  const room2 = generateSeats(
    "R2", 5, 10, "Room 2 · First Floor (Silent)", 2,
    ["R2-1B","R2-1D","R2-1F","R2-1H","R2-2A","R2-2C","R2-2E","R2-2G","R2-2I","R2-3B","R2-3D","R2-3F","R2-3H","R2-3J","R2-4A","R2-4C","R2-4E","R2-4G","R2-5B","R2-5D","R2-5F","R2-5H"],
    ["R2-1J","R2-2J","R2-4I","R2-5J"],
    ["R2-3E"]
  );

  const allSeats = [...room1, ...room2];

  for (const seat of allSeats) {
    await prisma.seat.upsert({
      where: { id: seat.id },
      update: { status: seat.status, zone: seat.zone, floor: seat.floor },
      create: seat,
    });
  }

  console.log('Seeding complete. Total seats:', allSeats.length);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
