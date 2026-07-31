const sequelize = require("../config/connection");
const { User, Category, Post } = require("../models");

const userData = require("./userData.json");
const categoryData = require("./categoryData.json");
const postData = require("./postData.json");

const seedDatabase = async () => {
  await sequelize.sync({ force: true });

  const users = await User.bulkCreate(userData, { individualHooks: true });
  const categories = await Category.bulkCreate(categoryData);

  const postsWithIds = postData.map((post) => {
    const category = categories.find((c) => c.category_name === post.category_name);
    return {
      title: post.title,
      content: post.content,
      userId: users[post.user_index].id,
      categoryId: category ? category.id : null,
    };
  });

  await Post.bulkCreate(postsWithIds);

  console.log("✅ Database seeded successfully!");
  process.exit(0);
};

seedDatabase().catch((err) => {
  console.error("❌ Error seeding database:", err);
  process.exit(1);
});