const Skill = require("../models/Skill");
const User = require("../models/User");

// @desc    Get all skills (with search & filter)
// @route   GET /api/skills
// @access  Public
exports.getSkills = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      category,
      level,
      minPrice,
      maxPrice,
      availability,
      deliveryMode,
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    const query = { isActive: true };

    if (search) {
      query.$text = { $search: search };
    }
    if (category) query.category = category;
    if (level) query.level = level;
    if (availability) query.availability = availability;
    if (deliveryMode) query.deliveryMode = deliveryMode;
    if (minPrice || maxPrice) {
      query.pricePerHour = {};
      if (minPrice) query.pricePerHour.$gte = parseFloat(minPrice);
      if (maxPrice) query.pricePerHour.$lte = parseFloat(maxPrice);
    }

    const sortObj = {};
    sortObj[sortBy] = order === "asc" ? 1 : -1;

    const skills = await Skill.find(query)
      .populate("owner", "name email avatar rating location")
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort(sortObj);

    const total = await Skill.countDocuments(query);

    res.status(200).json({
      success: true,
      count: skills.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: skills,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single skill
// @route   GET /api/skills/:id
// @access  Public
exports.getSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id).populate(
      "owner",
      "name email avatar rating location bio reviewCount"
    );

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    res.status(200).json({ success: true, data: skill });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a skill listing
// @route   POST /api/skills
// @access  Private
exports.createSkill = async (req, res, next) => {
  try {
    req.body.owner = req.user._id;

    const skill = await Skill.create(req.body);

    // Add skill to user's skillsOffered array
    await User.findByIdAndUpdate(req.user._id, {
      $push: { skillsOffered: skill._id },
    });

    const populated = await skill.populate(
      "owner",
      "name email avatar rating"
    );

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a skill
// @route   PUT /api/skills/:id
// @access  Private (owner only)
exports.updateSkill = async (req, res, next) => {
  try {
    let skill = await Skill.findById(req.params.id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    // Check ownership
    if (skill.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this skill",
      });
    }

    skill = await Skill.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("owner", "name email avatar rating");

    res.status(200).json({ success: true, data: skill });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a skill
// @route   DELETE /api/skills/:id
// @access  Private (owner only)
exports.deleteSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    if (skill.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this skill",
      });
    }

    // Remove from user's skillsOffered
    await User.findByIdAndUpdate(skill.owner, {
      $pull: { skillsOffered: skill._id },
    });

    await Skill.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Skill deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};
