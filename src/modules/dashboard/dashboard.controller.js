
const userModel = require("./../../models/User.js");
const taskModel = require("./../../models/Task.js");

const DAY_MS = 24 * 60 * 60 * 1000;
const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function buildLastSevenDays(now = new Date()) {
    const todayUtcMs = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
    );
    const days = [];

    for (let offset = 6; offset >= 0; offset -= 1) {
        const date = new Date(todayUtcMs - offset * DAY_MS);
        days.push({
            dateKey: date.toISOString().slice(0, 10),
            day: DAY_LABELS[date.getUTCDay()],
            completed: 0,
            planned: 0
        });
    }

    return {
        days,
        startDate: new Date(todayUtcMs - 6 * DAY_MS),
        endDate: new Date(todayUtcMs + DAY_MS)
    };
}

async function getWeeklyThroughput(userId) {
    const { days, startDate, endDate } = buildLastSevenDays();
    const dayByKey = new Map(days.map((entry) => [entry.dateKey, entry]));

    const [aggregation] = await taskModel.aggregate([
        {
            $match: {
                user: userId,
                $or: [
                    { createdAt: { $gte: startDate, $lt: endDate } },
                    {
                        isCompleted: true,
                        completedAt: { $gte: startDate, $lt: endDate }
                    }
                ]
            }
        },
        {
            $facet: {
                planned: [
                    {
                        $match: {
                            createdAt: { $gte: startDate, $lt: endDate }
                        }
                    },
                    {
                        $group: {
                            _id: {
                                $dateToString: {
                                    format: "%Y-%m-%d",
                                    date: "$createdAt"
                                }
                            },
                            count: { $sum: 1 }
                        }
                    }
                ],
                completed: [
                    {
                        $match: {
                            isCompleted: true,
                            completedAt: { $gte: startDate, $lt: endDate }
                        }
                    },
                    {
                        $group: {
                            _id: {
                                $dateToString: {
                                    format: "%Y-%m-%d",
                                    date: "$completedAt"
                                }
                            },
                            count: { $sum: 1 }
                        }
                    }
                ]
            }
        }
    ]);

    for (const item of aggregation?.planned ?? []) {
        const entry = dayByKey.get(item._id);
        if (entry) {
            entry.planned = item.count;
        }
    }

    for (const item of aggregation?.completed ?? []) {
        const entry = dayByKey.get(item._id);
        if (entry) {
            entry.completed = item.count;
        }
    }

    const hasActivity = days.some(
        (entry) => entry.planned > 0 || entry.completed > 0
    );

    if (!hasActivity) {
        return [];
    }

    return days.map(({ day, completed, planned }) => ({
        day,
        completed,
        planned
    }));
}

exports.getDashboard = async (req, res, next) => {
    try {
        const userID = req.user._id;

        const user = await userModel
            .findById(userID)
            .select("-password -__v");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const weeklyThroughput = await getWeeklyThroughput(user._id);

        return res.status(200).json({
            success: true,
            data: {
                user,
                weeklyThroughput
            }
        });

    } catch (err) {
        next(err);
    }
};
