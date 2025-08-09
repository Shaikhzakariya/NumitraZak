import React, { useState, useEffect, createContext, useContext } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Calendar, Utensils, Activity, Droplet, History, Home, Loader2, PlusCircle, Trash2, Edit, Camera, Flame, Candy, ChevronDown, ChevronUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts'; // Added RadarChart components

// Context for Firebase and User
const AppContext = createContext(null);


// Main App Component
const App = () => {
    const [db, setDb] = useState(null);
    const [auth, setAuth] = useState(null);
    const [userId, setUserId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState('dashboard'); // 'dashboard', 'glucose', 'food', 'exercise', 'history', 'imageAnalysis', 'imageAnalysisHistory'
    const [showModal, setShowModal] = useState(false);
    const [modalContent, setModalContent] = useState('');
    const [modalAction, setModalAction] = useState(null);

    // Initialize Firebase and handle authentication
    useEffect(() => {
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        let firebaseConfig = {};

        // Safely parse __firebase_config, ensuring it's always an object
        if (typeof __firebase_config === 'string' && __firebase_config.trim() !== '') {
            try {
                firebaseConfig = JSON.parse(__firebase_config);
            } catch (e) {
                console.error("Failed to parse __firebase_config. It might be malformed JSON:", e);
                firebaseConfig = {};
            }
        } else {
            console.warn("__firebase_config is not a valid string or is empty. Using default empty config.");
            firebaseConfig = {};
        }

        try {
            const app = initializeApp(firebaseConfig);
            const firestore = getFirestore(app);
            const firebaseAuth = getAuth(app);

            setDb(firestore);
            setAuth(firebaseAuth);

            const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

            if (initialAuthToken) {
                signInWithCustomToken(firebaseAuth, initialAuthToken)
                    .then(() => {
                        console.log("Signed in with custom token.");
                    })
                    .catch((error) => {
                        console.error("Error signing in with custom token:", error);
                        signInAnonymously(firebaseAuth).then(() => console.log("Signed in anonymously.")).catch(console.error);
                    });
            } else {
                signInAnonymously(firebaseAuth)
                    .then(() => {
                        console.log("Signed in anonymously.");
                    })
                    .catch(console.error);
            }

            const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
                if (user) {
                    setUserId(user.uid);
                    setLoading(false);
                } else {
                    setUserId(null);
                    setLoading(false);
                }
            });

            return () => unsubscribe();
        } catch (error) {
            console.error("Failed to initialize Firebase app:", error);
            setLoading(false);
        }
    }, []);

    const showCustomModal = (content, action = null) => {
        setModalContent(content);
        setModalAction(() => action);
        setShowModal(true);
    };

    const closeCustomModal = () => {
        setShowModal(false);
        setModalContent('');
        setModalAction(null);
    };

    const CustomModal = ({ content, onConfirm, onCancel }) => (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full">
                <p className="text-lg mb-4 text-center">{content}</p>
                <div className="flex justify-center space-x-4">
                    {onConfirm && (
                        <button
                            onClick={() => { onConfirm && onConfirm(); onCancel(); }}
                            className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-md transition duration-300"
                        >
                            Confirm
                        </button>
                    )}
                    <button
                        onClick={onCancel}
                        className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-md transition duration-300"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <Loader2 className="animate-spin text-blue-500 w-12 h-12" />
                <p className="ml-3 text-lg text-gray-700">Loading application...</p>
            </div>
        );
    }

    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <Dashboard />;
            case 'glucose':
                return <GlucoseTracker showCustomModal={showCustomModal} />;
            case 'food':
                return <FoodTracker showCustomModal={showCustomModal} />;
            case 'exercise':
                return <ExerciseTracker showCustomModal={showCustomModal} />;
            case 'history':
                return <HistoryPage showCustomModal={showCustomModal} />;
            case 'imageAnalysis':
                return <ImageAnalysis showCustomModal={showCustomModal} />;
            case 'imageAnalysisHistory':
                return <ImageAnalysisHistory showCustomModal={showCustomModal} />;
            default:
                return <Dashboard />;
        }
    };

    return (
        <AppContext.Provider value={{ db, auth, userId, showCustomModal }}>
            <div className="min-h-screen bg-gray-50 font-inter text-gray-800 flex flex-col">
                {/* Header */}
                <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4 shadow-lg">
                    <div className="container mx-auto flex justify-between items-center">
                        <h1 className="text-3xl font-bold rounded-md px-2 py-1 bg-white bg-opacity-20">Diabetes Mitra</h1>
                        {userId && (
                            <div className="text-sm bg-white bg-opacity-20 px-3 py-1 rounded-full flex items-center">
                                <span className="mr-2">User ID:</span>
                                <span className="font-mono text-xs truncate">{userId}</span>
                            </div>
                        )}
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-grow container mx-auto p-4 md:p-6">
                    {renderPage()}
                </main>

                {/* Navigation Bar */}
                <nav className="bg-white shadow-lg p-3 fixed bottom-0 left-0 right-0 z-40 md:relative md:p-0 md:shadow-none">
                    <div className="container mx-auto flex justify-around items-center">
                        <NavItem icon={<Home className="w-6 h-6" />} label="Dashboard" onClick={() => setCurrentPage('dashboard')} active={currentPage === 'dashboard'} />
                        <NavItem icon={<Droplet className="w-6 h-6" />} label="Glucose" onClick={() => setCurrentPage('glucose')} active={currentPage === 'glucose'} />
                        <NavItem icon={<Utensils className="w-6 h-6" />} label="Food" onClick={() => setCurrentPage('food')} active={currentPage === 'food'} />
                        <NavItem icon={<Activity className="w-6 h-6" />} label="Exercise" onClick={() => setCurrentPage('exercise')} active={currentPage === 'exercise'} />
                        <NavItem icon={<Camera className="w-6 h-6" />} label="Analyze Food" onClick={() => setCurrentPage('imageAnalysis')} active={currentPage === 'imageAnalysis'} />
                        <NavItem icon={<History className="w-6 h-6" />} label="History" onClick={() => setCurrentPage('history')} active={currentPage === 'history'} />
                        <NavItem icon={<Camera className="w-6 h-6" />} label="Image History" onClick={() => setCurrentPage('imageAnalysisHistory')} active={currentPage === 'imageAnalysisHistory'} />
                    </div>
                </nav>

                {showModal && (
                    <CustomModal
                        content={modalContent}
                        onConfirm={modalAction}
                        onCancel={closeCustomModal}
                    />
                )}
            </div>
        </AppContext.Provider>
    );
};

// Navigation Item Component
const NavItem = ({ icon, label, onClick, active }) => (
    <button
        onClick={onClick}
        className={`flex flex-col items-center p-2 rounded-lg transition-colors duration-200 ${active ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-500 hover:bg-gray-100'}`}
    >
        {icon}
        <span className="text-xs mt-1">{label}</span>
    </button>
);

// Dashboard Component
const Dashboard = () => {
    const { db, userId } = useContext(AppContext);
    const [glucoseReadings, setGlucoseReadings] = useState([]);
    const [foodEntries, setFoodEntries] = useState([]);
    const [exerciseEntries, setExerciseEntries] = useState([]);
    const [latestImageAnalysisData, setLatestImageAnalysisData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!db || !userId) return;

        setLoading(true);
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        const userGlucosePath = `artifacts/${appId}/users/${userId}/glucoseReadings`;
        const userFoodPath = `artifacts/${appId}/users/${userId}/foodEntries`;
        const userExercisePath = `artifacts/${appId}/users/${userId}/exerciseEntries`;
        const userImageAnalysisPath = `artifacts/${appId}/users/${userId}/imageAnalysisResults`;

        const qGlucose = query(collection(db, userGlucosePath));
        const unsubscribeGlucose = onSnapshot(qGlucose, (snapshot) => {
            const readings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            readings.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));
            setGlucoseReadings(readings);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching glucose readings:", error);
            setLoading(false);
        });

        const qFood = query(collection(db, userFoodPath));
        const unsubscribeFood = onSnapshot(qFood, (snapshot) => {
            const entries = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            entries.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));
            setFoodEntries(entries);
        }, (error) => {
            console.error("Error fetching food entries:", error);
        });

        const qImageAnalysis = query(collection(db, userImageAnalysisPath), orderBy('timestamp', 'desc'));
        const unsubscribeImageAnalysis = onSnapshot(qImageAnalysis, (snapshot) => {
            if (!snapshot.empty) {
                const latestAnalysis = snapshot.docs[0].data();
                setLatestImageAnalysisData(latestAnalysis);
            } else {
                setLatestImageAnalysisData(null);
            }
        }, (error) => {
            console.error("Error fetching latest image analysis results:", error);
        });

        const qExercise = query(collection(db, userExercisePath));
        const unsubscribeExercise = onSnapshot(qExercise, (snapshot) => {
            const entries = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            entries.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));
            setExerciseEntries(entries);
        }, (error) => {
            console.error("Error fetching exercise entries:", error);
        });

        return () => {
            unsubscribeGlucose();
            unsubscribeFood();
            unsubscribeExercise();
            unsubscribeImageAnalysis();
        };
    }, [db, userId]);

    const latestGlucose = glucoseReadings.length > 0 ? glucoseReadings[0] : null;

    const getAverageGlucose = () => {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentReadings = glucoseReadings.filter(reading => new Date(reading.date) >= sevenDaysAgo);
        if (recentReadings.length === 0) return 'N/A';
        const sum = recentReadings.reduce((acc, curr) => acc + parseFloat(curr.value), 0);
        return (sum / recentReadings.length).toFixed(2);
    };

    const getAnalyzedCarbs = () => {
        const today = new Date().toISOString().slice(0, 10);
        let totalCarbs = 0;

        const todayFood = foodEntries.filter(entry => entry.date === today);
        totalCarbs += todayFood.reduce((acc, curr) => acc + parseFloat(curr.carbohydrates || 0), 0);

        if (latestImageAnalysisData && latestImageAnalysisData.timestamp) {
            const analysisDate = new Date(latestImageAnalysisData.timestamp).toISOString().slice(0, 10);
            if (analysisDate === today && latestImageAnalysisData.foodItems) {
                totalCarbs += latestImageAnalysisData.foodItems.reduce((sum, item) => sum + (item.carbohydrates_g || 0), 0);
            }
        }
        
        return totalCarbs.toFixed(1);
    };

    const getTodayExerciseDuration = () => {
        const today = new Date().toISOString().slice(0, 10);
        const todayExercise = exerciseEntries.filter(entry => entry.date === today);
        const totalDuration = todayExercise.reduce((acc, curr) => acc + parseFloat(curr.duration || 0), 0);
        return totalDuration.toFixed(0);
    };

    const getAnalyzedFoodTotals = () => {
        if (!latestImageAnalysisData || !latestImageAnalysisData.foodItems) {
            return { carbs: 0, sugars: 0, calories: 0, suitability: 'N/A' }; // Changed N/A to 0 for calculations
        }
        const totalCarbs = latestImageAnalysisData.foodItems.reduce((sum, item) => sum + (item.carbohydrates_g || 0), 0);
        const totalSugars = latestImageAnalysisData.foodItems.reduce((sum, item) => sum + (item.sugars_g || 0), 0);
        const totalCalories = latestImageAnalysisData.foodItems.reduce((sum, item) => sum + (item.calories_kcal || 0), 0);
        const suitabilitySummary = latestImageAnalysisData.overallSummaryForDiabetics || 'No specific summary.';

        return {
            carbs: totalCarbs, // Keep as number for calculations
            sugars: totalSugars,
            calories: totalCalories,
            suitability: suitabilitySummary
        };
    };

    const analyzedTotals = getAnalyzedFoodTotals();

    // Prepare glucose data for chart (last 7 days)
    const glucoseDataForChart = (() => {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        const dailyAverages = {};
        glucoseReadings.forEach(reading => {
            const date = reading.date;
            if (new Date(date) >= sevenDaysAgo) {
                if (!dailyAverages[date]) {
                    dailyAverages[date] = { sum: 0, count: 0 };
                }
                dailyAverages[date].sum += parseFloat(reading.value);
                dailyAverages[date].count++;
            }
        });

        const chartData = Object.keys(dailyAverages).map(date => ({
            date: date.slice(5), // Format to MM-DD
            value: (dailyAverages[date].sum / dailyAverages[date].count).toFixed(2)
        }));

        chartData.sort((a, b) => new Date(`2000-${a.date}`) - new Date(`2000-${b.date}`));
        return chartData;
    })();

    // Prepare daily nutrient intake data for stacked bar chart
    const dailyNutrientData = (() => {
        const today = new Date().toISOString().slice(0, 10);
        const data = {};

        // Aggregate from manual food entries
        foodEntries.filter(entry => entry.date === today).forEach(entry => {
            const dateKey = entry.date;
            if (!data[dateKey]) data[dateKey] = { date: dateKey.slice(5), manualCarbs: 0, manualCalories: 0, manualSugars: 0, analyzedCarbs: 0, analyzedCalories: 0, analyzedSugars: 0 };
            data[dateKey].manualCarbs += parseFloat(entry.carbohydrates || 0);
            // Assuming average calories/sugars for manual entries, or you can add input fields for them
            // For simplicity, we'll just use carbs for manual for now, or assume 0 for calories/sugars
        });

        // Aggregate from image analysis results (only latest for today if available)
        if (latestImageAnalysisData && latestImageAnalysisData.timestamp) {
            const analysisDate = new Date(latestImageAnalysisData.timestamp).toISOString().slice(0, 10);
            if (analysisDate === today && latestImageAnalysisData.foodItems) {
                const dateKey = analysisDate;
                if (!data[dateKey]) data[dateKey] = { date: dateKey.slice(5), manualCarbs: 0, manualCalories: 0, manualSugars: 0, analyzedCarbs: 0, analyzedCalories: 0, analyzedSugars: 0 };
                latestImageAnalysisData.foodItems.forEach(item => {
                    data[dateKey].analyzedCarbs += (item.carbohydrates_g || 0);
                    data[dateKey].analyzedCalories += (item.calories_kcal || 0);
                    data[dateKey].analyzedSugars += (item.sugars_g || 0);
                });
            }
        }
        
        // Convert to array and sum manual and analyzed for display
        const chartData = Object.values(data).map(item => ({
            date: item.date,
            carbs: (item.manualCarbs + item.analyzedCarbs).toFixed(1),
            calories: (item.manualCalories + item.analyzedCalories).toFixed(0),
            sugars: (item.manualSugars + item.analyzedSugars).toFixed(1),
        }));

        return chartData;
    })();

    // Prepare data for Nutrient Balance Radar Chart
    const nutrientBalanceData = (() => {
        // Define arbitrary max values for the radar chart axes for visualization purposes.
        // These should ideally come from user-defined goals or dietary recommendations.
        const MAX_CARBS = 250; // grams
        const MAX_SUGARS = 50; // grams
        const MAX_CALORIES = 2000; // kcal

        const currentCarbs = parseFloat(getAnalyzedCarbs());
        const currentSugars = parseFloat(analyzedTotals.sugars);
        const currentCalories = parseFloat(analyzedTotals.calories);

        return [
            {
                nutrient: 'Carbohydrates',
                A: currentCarbs,
                fullMark: MAX_CARBS,
            },
            {
                nutrient: 'Sugars',
                A: currentSugars,
                fullMark: MAX_SUGARS,
            },
            {
                nutrient: 'Calories',
                A: currentCalories,
                fullMark: MAX_CALORIES,
            },
        ];
    })();


    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="animate-spin text-blue-500 w-8 h-8" />
                <p className="ml-2 text-gray-600">Loading dashboard data...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Your Diabetes Dashboard</h2>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Latest Glucose"
                    value={latestGlucose ? `${latestGlucose.value} mg/dL` : 'No data'}
                    description={latestGlucose ? `Recorded on ${latestGlucose.date} at ${latestGlucose.time}` : 'Add your first reading!'}
                    icon={<Droplet className="w-8 h-8 text-blue-600" />}
                />
                <StatCard
                    title="7-Day Avg. Glucose"
                    value={`${getAverageGlucose()} mg/dL`}
                    description="Average over the last 7 days"
                    icon={<Calendar className="w-8 h-8 text-green-600" />}
                />
                <StatCard
                    title="Analyzed Carbs"
                    value={`${getAnalyzedCarbs()} g`}
                    description="Total carbohydrates consumed today (manual + analyzed)"
                    icon={<Utensils className="w-8 h-8 text-orange-600" />}
                />
                <StatCard
                    title="Today's Exercise"
                    value={`${getTodayExerciseDuration()} min`}
                    description="Total exercise duration today"
                    icon={<Activity className="w-8 h-8 text-purple-600" />}
                />
                <StatCard
                    title="Analyzed Calories"
                    value={`${analyzedTotals.calories.toFixed(0)} kcal`}
                    description={latestImageAnalysisData ? `From latest food analysis` : 'Analyze food for data!'}
                    icon={<Flame className="w-8 h-8 text-red-600" />}
                />
                <StatCard
                    title="Analyzed Sugars"
                    value={`${analyzedTotals.sugars.toFixed(1)} g`}
                    description={latestImageAnalysisData ? `From latest food analysis` : 'Analyze food for data!'}
                    icon={<Candy className="w-8 h-8 text-pink-600" />}
                />
            </div>

            {/* Glucose Trend Chart */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-2xl font-semibold text-gray-800 mb-4">7-Day Glucose Trend</h3>
                {glucoseDataForChart.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={glucoseDataForChart} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                            <XAxis dataKey="date" />
                            <YAxis label={{ value: 'Glucose (mg/dL)', angle: -90, position: 'insideLeft' }} />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="value" stroke="#3b82f6" activeDot={{ r: 8 }} name="Avg. Glucose" />
                        </LineChart>
                    </ResponsiveContainer>
                ) : (
                    <p className="text-gray-500 text-center py-4">No glucose data for the last 7 days to display chart.</p>
                )}
            </div>

            {/* Daily Nutrient Intake Chart (Stacked Bar Chart) */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-2xl font-semibold text-gray-800 mb-4">Today's Nutrient Intake</h3>
                {dailyNutrientData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={dailyNutrientData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                            <XAxis dataKey="date" />
                            <YAxis label={{ value: 'Amount', angle: -90, position: 'insideLeft' }} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="carbs" stackId="a" fill="#f97316" name="Carbohydrates (g)" />
                            <Bar dataKey="sugars" stackId="a" fill="#ec4899" name="Sugars (g)" />
                            <Bar dataKey="calories" stackId="a" fill="#ef4444" name="Calories (kcal)" />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <p className="text-gray-500 text-center py-4">Log food or analyze an image to see daily nutrient intake.</p>
                )}
            </div>

            {/* Daily Nutrient Balance Radar Chart */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-2xl font-semibold text-gray-800 mb-4">Daily Nutrient Balance</h3>
                {nutrientBalanceData.some(d => d.A > 0) ? ( // Check if there's any data to display
                    <ResponsiveContainer width="100%" height={300}>
                        <RadarChart outerRadius={90} width={730} height={250} data={nutrientBalanceData}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="nutrient" />
                            <PolarRadiusAxis angle={30} domain={[0, 'auto']} /> {/* Adjusted domain for auto-scaling */}
                            <Radar name="Your Intake" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                            <Tooltip />
                            <Legend />
                        </RadarChart>
                    </ResponsiveContainer>
                ) : (
                    <p className="text-gray-500 text-center py-4">Log food or analyze an image to see your nutrient balance.</p>
                )}
            </div>

            {/* Recent Activity */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-2xl font-semibold text-gray-800 mb-4">Recent Activity</h3>
                <div className="space-y-4">
                    {glucoseReadings.slice(0, 3).map(reading => (
                        <ActivityItem
                            key={reading.id}
                            type="Glucose"
                            value={`${reading.value} mg/dL`}
                            date={`${reading.date} ${reading.time}`}
                            notes={reading.notes}
                            icon={<Droplet className="w-5 h-5 text-blue-500" />}
                        />
                    ))}
                    {foodEntries.slice(0, 3).map(entry => (
                        <ActivityItem
                            key={entry.id}
                            type="Food"
                            value={`${entry.item} (${entry.carbohydrates}g Carbs)`}
                            date={`${entry.date} ${entry.time}`}
                            notes={entry.notes}
                            icon={<Utensils className="w-5 h-5 text-orange-500" />}
                        />
                    ))}
                    {exerciseEntries.slice(0, 3).map(entry => (
                        <ActivityItem
                            key={entry.id}
                            type="Exercise"
                            value={`${entry.type} (${entry.duration} min)`}
                            date={`${entry.date} ${entry.time}`}
                            notes={entry.notes}
                            icon={<Activity className="w-5 h-5 text-purple-500" />}
                        />
                    ))}
                    {glucoseReadings.length === 0 && foodEntries.length === 0 && exerciseEntries.length === 0 && (
                        <p className="text-gray-500 text-center py-4">No recent activity. Start logging your data!</p>
                    )}
                </div>
            </div>
        </div>
    );
};

// Stat Card Component
const StatCard = ({ title, value, description, icon }) => (
    <div className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4">
        <div className="p-3 bg-blue-100 rounded-full">
            {icon}
        </div>
        <div>
            <h3 className="text-lg font-medium text-gray-600">{title}</h3>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-500 mt-1">{description}</p>
        </div>
    </div>
);

// Activity Item Component for Dashboard
const ActivityItem = ({ type, value, date, notes, icon }) => (
    <div className="flex items-start p-4 bg-gray-50 rounded-lg shadow-sm">
        <div className="mr-3 mt-1">{icon}</div>
        <div className="flex-grow">
            <p className="font-semibold text-gray-800">{type}: {value}</p>
            <p className="text-sm text-gray-500">{date}</p>
            {notes && <p className="text-sm text-gray-600 italic">Notes: {notes}</p>}
        </div>
    </div>
);

// Glucose Tracker Component
const GlucoseTracker = ({ showCustomModal }) => {
    const { db, userId } = useContext(AppContext);
    const [glucoseValue, setGlucoseValue] = useState('');
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
    const [time, setTime] = useState(new Date().toTimeString().slice(0, 5));
    const [notes, setNotes] = useState('');
    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        if (!db || !userId) return;

        setLoading(true);
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        const userGlucosePath = `artifacts/${appId}/users/${userId}/glucoseReadings`;

        const q = query(collection(db, userGlucosePath));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedReadings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            readings.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));
            setReadings(fetchedReadings);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching glucose readings:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [db, userId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!glucoseValue || !date || !time) {
            showCustomModal("Please fill in all required fields.");
            return;
        }
        if (isNaN(parseFloat(glucoseValue)) || parseFloat(glucoseValue) <= 0) {
            showCustomModal("Glucose value must be a positive number.");
            return;
        }

        const readingData = {
            value: parseFloat(glucoseValue),
            date,
            time,
            notes,
            timestamp: new Date().toISOString()
        };

        try {
            const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
            const userGlucosePath = `artifacts/${appId}/users/${userId}/glucoseReadings`;

            if (editingId) {
                await updateDoc(doc(db, userGlucosePath, editingId), readingData);
                showCustomModal("Glucose reading updated successfully!");
                setEditingId(null);
            } else {
                await addDoc(collection(db, userGlucosePath), readingData);
                showCustomModal("Glucose reading added successfully!");
            }
            setGlucoseValue('');
            setNotes('');
            setDate(new Date().toISOString().slice(0, 10));
            setTime(new Date().toTimeString().slice(0, 5));
        } catch (error) {
            console.error("Error adding/updating glucose reading:", error);
            showCustomModal("Failed to save glucose reading. Please try again.");
        }
    };

    const handleEdit = (reading) => {
        setEditingId(reading.id);
        setGlucoseValue(reading.value);
        setDate(reading.date);
        setTime(reading.time);
        setNotes(reading.notes || '');
    };

    const handleDelete = (id) => {
        showCustomModal("Are you sure you want to delete this glucose reading?", async () => {
            try {
                const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
                const userGlucosePath = `artifacts/${appId}/users/${userId}/glucoseReadings`;
                await deleteDoc(doc(db, userGlucosePath, id));
                showCustomModal("Glucose reading deleted successfully!");
            } catch (error) {
                console.error("Error deleting glucose reading:", error);
                showCustomModal("Failed to delete glucose reading. Please try again.");
            }
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="animate-spin text-blue-500 w-8 h-8" />
                <p className="ml-2 text-gray-600">Loading glucose readings...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Track Your Blood Glucose</h2>

            {/* Input Form */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="glucoseValue" className="block text-sm font-medium text-gray-700">Glucose Value (mg/dL)</label>
                        <input
                            type="number"
                            id="glucoseValue"
                            value={glucoseValue}
                            onChange={(e) => setGlucoseValue(e.target.value)}
                            placeholder="e.g., 120"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="glucoseDate" className="block text-sm font-medium text-gray-700">Date</label>
                            <input
                                type="date"
                                id="glucoseDate"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="glucoseTime" className="block text-sm font-medium text-gray-700">Time</label>
                            <input
                                type="time"
                                id="glucoseTime"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="glucoseNotes" className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
                        <textarea
                            id="glucoseNotes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows="3"
                            placeholder="e.g., Before breakfast, After meal, Feeling low"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                        ></textarea>
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition duration-300 flex items-center justify-center"
                    >
                        {editingId ? <><Edit className="w-5 h-5 mr-2" /> Update Reading</> : <><PlusCircle className="w-5 h-5 mr-2" /> Add Reading</>}
                    </button>
                    {editingId && (
                        <button
                            type="button"
                            onClick={() => { setEditingId(null); setGlucoseValue(''); setNotes(''); setDate(new Date().toISOString().slice(0, 10)); setTime(new Date().toTimeString().slice(0, 5)); }}
                            className="w-full bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-md shadow-md transition duration-300 mt-2"
                        >
                            Cancel Edit
                        </button>
                    )}
                </form>
            </div>

            {/* Recent Readings List */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-2xl font-semibold text-gray-800 mb-4">Recent Glucose Readings</h3>
                {readings.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No glucose readings yet. Add one above!</p>
                ) : (
                    <ul className="divide-y divide-gray-200">
                        {readings.slice(0, 5).map((reading) => (
                            <li key={reading.id} className="py-3 flex justify-between items-center">
                                <div>
                                    <p className="text-lg font-medium text-gray-900">{reading.value} mg/dL</p>
                                    <p className="text-sm text-gray-500">{reading.date} at {reading.time}</p>
                                    {reading.notes && <p className="text-sm text-gray-600 italic">Notes: {reading.notes}</p>}
                                </div>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => handleEdit(reading)}
                                        className="p-2 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
                                        title="Edit"
                                    >
                                        <Edit className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(reading.id)}
                                        className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

// Food Tracker Component
const FoodTracker = ({ showCustomModal }) => {
    const { db, userId } = useContext(AppContext);
    const [item, setItem] = useState('');
    const [carbohydrates, setCarbohydrates] = useState('');
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
    const [time, setTime] = useState(new Date().toTimeString().slice(0, 5));
    const [notes, setNotes] = useState('');
    const [foodEntries, setFoodEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        if (!db || !userId) return;

        setLoading(true);
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        const userFoodPath = `artifacts/${appId}/users/${userId}/foodEntries`;

        const q = query(collection(db, userFoodPath));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedEntries = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            fetchedEntries.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));
            setFoodEntries(fetchedEntries);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching food entries:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [db, userId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!item || !carbohydrates || !date || !time) {
            showCustomModal("Please fill in all required fields.");
            return;
        }
        if (isNaN(parseFloat(carbohydrates)) || parseFloat(carbohydrates) < 0) {
            showCustomModal("Carbohydrates must be a non-negative number.");
            return;
        }

        const entryData = {
            item,
            carbohydrates: parseFloat(carbohydrates),
            date,
            time,
            notes,
            timestamp: new Date().toISOString()
        };

        try {
            const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
            const userFoodPath = `artifacts/${appId}/users/${userId}/foodEntries`;

            if (editingId) {
                await updateDoc(doc(db, userFoodPath, editingId), entryData);
                showCustomModal("Food entry updated successfully!");
                setEditingId(null);
            } else {
                await addDoc(collection(db, userFoodPath), entryData);
                showCustomModal("Food entry added successfully!");
            }
            setItem('');
            setCarbohydrates('');
            setNotes('');
            setDate(new Date().toISOString().slice(0, 10));
            setTime(new Date().toTimeString().slice(0, 5));
        } catch (error) {
            console.error("Error adding/updating food entry:", error);
            showCustomModal("Failed to save food entry. Please try again.");
        }
    };

    const handleEdit = (entry) => {
        setEditingId(entry.id);
        setItem(entry.item);
        setCarbohydrates(entry.carbohydrates);
        setDate(entry.date);
        setTime(entry.time);
        setNotes(entry.notes || '');
    };

    const handleDelete = (id) => {
        showCustomModal("Are you sure you want to delete this food entry?", async () => {
            try {
                const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
                const userFoodPath = `artifacts/${appId}/users/${userId}/foodEntries`;
                await deleteDoc(doc(db, userFoodPath, id));
                showCustomModal("Food entry deleted successfully!");
            } catch (error) {
                console.error("Error deleting food entry:", error);
                showCustomModal("Failed to delete food entry. Please try again.");
            }
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="animate-spin text-blue-500 w-8 h-8" />
                <p className="ml-2 text-gray-600">Loading food entries...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Log Your Food Intake</h2>

            {/* Input Form */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="foodItem" className="block text-sm font-medium text-gray-700">Food Item</label>
                        <input
                            type="text"
                            id="foodItem"
                            value={item}
                            onChange={(e) => setItem(e.target.value)}
                            placeholder="e.g., Dal, Roti, Rice"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="carbohydrates" className="block text-sm font-medium text-gray-700">Carbohydrates (grams)</label>
                        <input
                            type="number"
                            id="carbohydrates"
                            value={carbohydrates}
                            onChange={(e) => setCarbohydrates(e.target.value)}
                            placeholder="e.g., 30"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="foodDate" className="block text-sm font-medium text-gray-700">Date</label>
                            <input
                                type="date"
                                id="foodDate"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="foodTime" className="block text-sm font-medium text-gray-700">Time</label>
                            <input
                                type="time"
                                id="foodTime"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="foodNotes" className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
                        <textarea
                            id="foodNotes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows="3"
                            placeholder="e.g., Lunch, Small portion, Restaurant food"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                        ></textarea>
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition duration-300 flex items-center justify-center"
                    >
                        {editingId ? <><Edit className="w-5 h-5 mr-2" /> Update Entry</> : <><PlusCircle className="w-5 h-5 mr-2" /> Add Entry</>}
                    </button>
                    {editingId && (
                        <button
                            type="button"
                            onClick={() => { setEditingId(null); setItem(''); setCarbohydrates(''); setNotes(''); setDate(new Date().toISOString().slice(0, 10)); setTime(new Date().toTimeString().slice(0, 5)); }}
                            className="w-full bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-md shadow-md transition duration-300 mt-2"
                        >
                            Cancel Edit
                        </button>
                    )}
                </form>
            </div>

            {/* Recent Food Entries List */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-2xl font-semibold text-gray-800 mb-4">Recent Food Entries</h3>
                {foodEntries.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No food entries yet. Add one above!</p>
                ) : (
                    <ul className="divide-y divide-gray-200">
                        {foodEntries.slice(0, 5).map((entry) => (
                            <li key={entry.id} className="py-3 flex justify-between items-center">
                                <div>
                                    <p className="text-lg font-medium text-gray-900">{entry.item} ({entry.carbohydrates}g Carbs)</p>
                                    <p className="text-sm text-gray-500">{entry.date} at {entry.time}</p>
                                    {entry.notes && <p className="text-sm text-gray-600 italic">Notes: {entry.notes}</p>}
                                </div>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => handleEdit(entry)}
                                        className="p-2 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
                                        title="Edit"
                                    >
                                        <Edit className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(entry.id)}
                                        className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

// Exercise Tracker Component
const ExerciseTracker = ({ showCustomModal }) => {
    const { db, userId } = useContext(AppContext);
    const [type, setType] = useState('');
    const [duration, setDuration] = useState('');
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
    const [time, setTime] = useState(new Date().toTimeString().slice(0, 5));
    const [notes, setNotes] = useState('');
    const [exerciseEntries, setExerciseEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        if (!db || !userId) return;

        setLoading(true);
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        const userExercisePath = `artifacts/${appId}/users/${userId}/exerciseEntries`;

        const q = query(collection(db, userExercisePath));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedEntries = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            fetchedEntries.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));
            setExerciseEntries(fetchedEntries);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching exercise entries:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [db, userId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!type || !duration || !date || !time) {
            showCustomModal("Please fill in all required fields.");
            return;
        }
        if (isNaN(parseFloat(duration)) || parseFloat(duration) <= 0) {
            showCustomModal("Duration must be a positive number.");
            return;
        }

        const entryData = {
            type,
            duration: parseFloat(duration),
            date,
            time,
            notes,
            timestamp: new Date().toISOString()
        };

        try {
            const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
            const userExercisePath = `artifacts/${appId}/users/${userId}/exerciseEntries`;

            if (editingId) {
                await updateDoc(doc(db, userExercisePath, editingId), entryData);
                showCustomModal("Exercise entry updated successfully!");
                setEditingId(null);
            } else {
                await addDoc(collection(db, userExercisePath), entryData);
                showCustomModal("Exercise entry added successfully!");
            }
            setType('');
            setDuration('');
            setNotes('');
            setDate(new Date().toISOString().slice(0, 10));
            setTime(new Date().toTimeString().slice(0, 5));
        } catch (error) {
            console.error("Error adding/updating exercise entry:", error);
            showCustomModal("Failed to save exercise entry. Please try again.");
        }
    };

    const handleEdit = (entry) => {
        setEditingId(entry.id);
        setType(entry.type);
        setDuration(entry.duration);
        setDate(entry.date);
        setTime(entry.time);
        setNotes(entry.notes || '');
    };

    const handleDelete = (id) => {
        showCustomModal("Are you sure you want to delete this exercise entry?", async () => {
            try {
                const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
                const userExercisePath = `artifacts/${appId}/users/${userId}/exerciseEntries`;
                await deleteDoc(doc(db, userExercisePath, id));
                showCustomModal("Exercise entry deleted successfully!");
            } catch (error) {
                console.error("Error deleting exercise entry:", error);
                showCustomModal("Failed to delete exercise entry. Please try again.");
            }
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="animate-spin text-blue-500 w-8 h-8" />
                <p className="ml-2 text-gray-600">Loading exercise entries...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Log Your Exercise</h2>

            {/* Input Form */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="exerciseType" className="block text-sm font-medium text-gray-700">Exercise Type</label>
                        <input
                            type="text"
                            id="exerciseType"
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            placeholder="e.g., Walking, Yoga, Cycling"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="duration" className="block text-sm font-medium text-gray-700">Duration (minutes)</label>
                        <input
                            type="number"
                            id="duration"
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            placeholder="e.g., 30"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="exerciseDate" className="block text-sm font-medium text-gray-700">Date</label>
                            <input
                                type="date"
                                id="exerciseDate"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="exerciseTime" className="block text-sm font-medium text-gray-700">Time</label>
                            <input
                                type="time"
                                id="exerciseTime"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="exerciseNotes" className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
                        <textarea
                            id="exerciseNotes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows="3"
                            placeholder="e.g., Morning walk, High intensity, Felt good"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                        ></textarea>
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md shadow-md transition duration-300 flex items-center justify-center"
                    >
                        {editingId ? <><Edit className="w-5 h-5 mr-2" /> Update Entry</> : <><PlusCircle className="w-5 h-5 mr-2" /> Add Entry</>}
                    </button>
                    {editingId && (
                        <button
                            type="button"
                            onClick={() => { setEditingId(null); setType(''); setDuration(''); setNotes(''); setDate(new Date().toISOString().slice(0, 10)); setTime(new Date().toTimeString().slice(0, 5)); }}
                            className="w-full bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-md shadow-md transition duration-300 mt-2"
                        >
                            Cancel Edit
                        </button>
                    )}
                </form>
            </div>

            {/* Recent Exercise Entries List */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-2xl font-semibold text-gray-800 mb-4">Recent Exercise Entries</h3>
                {exerciseEntries.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No exercise entries yet. Add one above!</p>
                ) : (
                    <ul className="divide-y divide-gray-200">
                        {exerciseEntries.slice(0, 5).map((entry) => (
                            <li key={entry.id} className="py-3 flex justify-between items-center">
                                <div>
                                    <p className="text-lg font-medium text-gray-900">{entry.type} ({entry.duration} min)</p>
                                    <p className="text-sm text-gray-500">{entry.date} at {entry.time}</p>
                                    {entry.notes && <p className="text-sm text-gray-600 italic">Notes: {entry.notes}</p>}
                                </div>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => handleEdit(entry)}
                                        className="p-2 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
                                        title="Edit"
                                    >
                                        <Edit className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(entry.id)}
                                        className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

// History Page Component
const HistoryPage = ({ showCustomModal }) => {
    const { db, userId } = useContext(AppContext);
    const [allEntries, setAllEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedChart, setExpandedChart] = useState(null);

    useEffect(() => {
        if (!db || !userId) return;

        setLoading(true);
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        const glucosePath = `artifacts/${appId}/users/${userId}/glucoseReadings`;
        const foodPath = `artifacts/${appId}/users/${userId}/foodEntries`;
        const exercisePath = `artifacts/${appId}/users/${userId}/exerciseEntries`;

        let glucoseReadings = [];
        let foodEntries = [];
        let exerciseEntries = [];

        const updateAllEntries = (g, f, e) => {
            glucoseReadings = g;
            foodEntries = f;
            exerciseEntries = e;
            const combined = [...glucoseReadings, ...foodEntries, ...exerciseEntries];
            combined.sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));
            setAllEntries(combined);
            setLoading(false);
        };

        const unsubscribeGlucose = onSnapshot(collection(db, glucosePath), (snapshot) => {
            const readings = snapshot.docs.map(doc => ({ id: doc.id, type: 'glucose', ...doc.data() }));
            updateAllEntries(readings, foodEntries, exerciseEntries);
        }, (error) => console.error("Error fetching glucose history:", error));

        const unsubscribeFood = onSnapshot(collection(db, foodPath), (snapshot) => {
            const entries = snapshot.docs.map(doc => ({ id: doc.id, type: 'food', ...doc.data() }));
            updateAllEntries(glucoseReadings, entries, exerciseEntries);
        }, (error) => console.error("Error fetching food history:", error));

        const unsubscribeExercise = onSnapshot(collection(db, exercisePath), (snapshot) => {
            const entries = snapshot.docs.map(doc => ({ id: doc.id, type: 'exercise', ...doc.data() }));
            updateAllEntries(glucoseReadings, foodEntries, entries);
        }, (error) => console.error("Error fetching exercise history:", error));

        return () => {
            unsubscribeGlucose();
            unsubscribeFood();
            unsubscribeExercise();
        };
    }, [db, userId]);

    const handleDelete = async (entry) => {
        showCustomModal(`Are you sure you want to delete this ${entry.type} entry?`, async () => {
            try {
                const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
                let collectionPath;
                switch (entry.type) {
                    case 'glucose':
                        collectionPath = `artifacts/${appId}/users/${userId}/glucoseReadings`;
                        break;
                    case 'food':
                        collectionPath = `artifacts/${appId}/users/${userId}/foodEntries`;
                        break;
                    case 'exercise':
                        collectionPath = `artifacts/${appId}/users/${userId}/exerciseEntries`;
                        break;
                    default:
                        return;
                }
                await deleteDoc(doc(db, collectionPath, entry.id));
                showCustomModal(`${entry.type} entry deleted successfully!`);
            } catch (error) {
                console.error(`Error deleting ${entry.type} entry:`, error);
                showCustomModal(`Failed to delete ${entry.type} entry. Please try again.`);
            }
        });
    };

    // Prepare glucose data for chart (daily averages)
    const glucoseDataForChart = (() => {
        const dailyAverages = {};
        allEntries.filter(entry => entry.type === 'glucose').forEach(reading => {
            const date = reading.date;
            if (!dailyAverages[date]) {
                dailyAverages[date] = { sum: 0, count: 0 };
            }
            dailyAverages[date].sum += parseFloat(reading.value);
            dailyAverages[date].count++;
        });

        const chartData = Object.keys(dailyAverages).map(date => ({
            date: date.slice(5),
            value: (dailyAverages[date].sum / dailyAverages[date].count).toFixed(2)
        }));

        chartData.sort((a, b) => new Date(`2000-${a.date}`) - new Date(`2000-${b.date}`));
        return chartData;
    })();

    // Prepare food data for chart (daily total carbs)
    const foodDataForChart = (() => {
        const dailyCarbs = {};
        allEntries.filter(entry => entry.type === 'food').forEach(food => {
            const date = food.date;
            if (!dailyCarbs[date]) {
                dailyCarbs[date] = 0;
            }
            dailyCarbs[date] += parseFloat(food.carbohydrates || 0);
        });

        const chartData = Object.keys(dailyCarbs).map(date => ({
            date: date.slice(5),
            carbs: dailyCarbs[date].toFixed(1)
        }));

        chartData.sort((a, b) => new Date(`2000-${a.date}`) - new Date(`2000-${b.date}`));
        return chartData;
    })();

    // Prepare exercise data for chart (daily total duration)
    const exerciseDataForChart = (() => {
        const dailyDuration = {};
        allEntries.filter(entry => entry.type === 'exercise').forEach(exercise => {
            const date = exercise.date;
            if (!dailyDuration[date]) {
                dailyDuration[date] = 0;
            }
            dailyDuration[date] += parseFloat(exercise.duration || 0);
        });

        const chartData = Object.keys(dailyDuration).map(date => ({
            date: date.slice(5),
            duration: dailyDuration[date].toFixed(0)
        }));

        chartData.sort((a, b) => new Date(`2000-${a.date}`) - new Date(`2000-${b.date}`));
        return chartData;
    })();

    // Prepare glucose range distribution data
    const glucoseRangeData = (() => {
        const ranges = {
            'Low (<70)': 0,
            'Normal (70-180)': 0,
            'High (>180)': 0,
        };

        allEntries.filter(entry => entry.type === 'glucose').forEach(reading => {
            const value = parseFloat(reading.value);
            if (value < 70) {
                ranges['Low (<70)']++;
            } else if (value >= 70 && value <= 180) {
                ranges['Normal (70-180)']++;
            } else {
                ranges['High (>180)']++;
            }
        });

        return Object.keys(ranges).map(range => ({
            name: range,
            count: ranges[range]
        }));
    })();


    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="animate-spin text-blue-500 w-8 h-8" />
                <p className="ml-2 text-gray-600">Loading history...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Your Activity History</h2>

            {/* Glucose History Chart */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <button
                    onClick={() => setExpandedChart(expandedChart === 'glucose' ? null : 'glucose')}
                    className="w-full flex justify-between items-center py-2 px-4 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-lg font-medium mb-4"
                >
                    Glucose History Chart
                    {expandedChart === 'glucose' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
                {expandedChart === 'glucose' && (
                    glucoseDataForChart.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={glucoseDataForChart} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                                <XAxis dataKey="date" />
                                <YAxis label={{ value: 'Glucose (mg/dL)', angle: -90, position: 'insideLeft' }} />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="value" stroke="#3b82f6" activeDot={{ r: 8 }} name="Avg. Glucose" />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-gray-500 text-center py-4">No glucose data to display chart.</p>
                    )
                )}
            </div>

            {/* Daily Carbohydrate Intake Chart */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <button
                    onClick={() => setExpandedChart(expandedChart === 'carbs' ? null : 'carbs')}
                    className="w-full flex justify-between items-center py-2 px-4 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-lg font-medium mb-4"
                >
                    Daily Carbohydrate Intake Chart
                    {expandedChart === 'carbs' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
                {expandedChart === 'carbs' && (
                    foodDataForChart.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={foodDataForChart} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                                <XAxis dataKey="date" />
                                <YAxis label={{ value: 'Carbohydrates (g)', angle: -90, position: 'insideLeft' }} />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="carbs" fill="#f97316" name="Total Carbs" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-gray-500 text-center py-4">No food data to display carbohydrate chart.</p>
                    )
                )}
            </div>

            {/* Daily Exercise Duration Chart */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <button
                    onClick={() => setExpandedChart(expandedChart === 'exercise' ? null : 'exercise')}
                    className="w-full flex justify-between items-center py-2 px-4 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-lg font-medium mb-4"
                >
                    Daily Exercise Duration Chart
                    {expandedChart === 'exercise' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
                {expandedChart === 'exercise' && (
                    exerciseDataForChart.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={exerciseDataForChart} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                                <XAxis dataKey="date" />
                                <YAxis label={{ value: 'Duration (min)', angle: -90, position: 'insideLeft' }} />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="duration" stroke="#8884d8" activeDot={{ r: 8 }} name="Total Duration" />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-gray-500 text-center py-4">No exercise data to display chart.</p>
                    )
                )}
            </div>

            {/* Glucose Reading Distribution Chart */}
            <div className="bg-white p-6 rounded-xl shadow-md">
                <button
                    onClick={() => setExpandedChart(expandedChart === 'glucoseDistribution' ? null : 'glucoseDistribution')}
                    className="w-full flex justify-between items-center py-2 px-4 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-lg font-medium mb-4"
                >
                    Glucose Reading Distribution
                    {expandedChart === 'glucoseDistribution' ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
                {expandedChart === 'glucoseDistribution' && (
                    glucoseRangeData.some(d => d.count > 0) ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={glucoseRangeData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                                <XAxis dataKey="name" />
                                <YAxis label={{ value: 'Number of Readings', angle: -90, position: 'insideLeft' }} />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="count" fill="#3b82f6" name="Readings Count" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-gray-500 text-center py-4">No glucose data to display distribution chart.</p>
                    )
                )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
                {allEntries.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No history to display. Start logging your data!</p>
                ) : (
                    <ul className="divide-y divide-gray-200">
                        {allEntries.map((entry) => (
                            <li key={entry.id} className="py-4 flex justify-between items-center">
                                <div className="flex items-start space-x-3">
                                    {entry.type === 'glucose' && <Droplet className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" />}
                                    {entry.type === 'food' && <Utensils className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />}
                                    {entry.type === 'exercise' && <Activity className="w-6 h-6 text-purple-500 flex-shrink-0 mt-1" />}
                                    <div>
                                        {entry.type === 'glucose' && (
                                            <p className="text-lg font-medium text-gray-900">Glucose: {entry.value} mg/dL</p>
                                        )}
                                        {entry.type === 'food' && (
                                            <p className="text-lg font-medium text-gray-900">Food: {entry.item} ({entry.carbohydrates}g Carbs)</p>
                                        )}
                                        {entry.type === 'exercise' && (
                                            <p className="text-lg font-medium text-gray-900">Exercise: {entry.type} ({entry.duration} min)</p>
                                        )}
                                        <p className="text-sm text-gray-500">{entry.date} at {entry.time}</p>
                                        {entry.notes && <p className="text-sm text-gray-600 italic">Notes: {entry.notes}</p>}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(entry)}
                                    className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                                    title="Delete"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

// New Image Analysis Component
const ImageAnalysis = ({ showCustomModal }) => {
    const { db, userId } = useContext(AppContext);
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [loadingAnalysis, setLoadingAnalysis] = useState(false);
    const [error, setError] = useState(null);

    const [displayedOverallSummary, setDisplayedOverallSummary] = useState('');
    const [displayedRecommendations, setDisplayedRecommendations] = useState({});
    const TYPING_SPEED_MS = 20;

    const handleImageChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setSelectedImage(file);
            setImagePreview(URL.createObjectURL(file));
            setAnalysisResult(null);
            setDisplayedOverallSummary('');
            setDisplayedRecommendations({});
            setError(null);
        } else {
            setSelectedImage(null);
            setImagePreview(null);
            setAnalysisResult(null);
            setDisplayedOverallSummary('');
            setDisplayedRecommendations({});
            setError(null);
        }
    };

    const animateOverallSummary = (fullText) => {
        console.log("Starting overall summary typing animation...");
        let i = 0;
        setDisplayedOverallSummary('');

        const typingInterval = setInterval(() => {
            if (i < fullText.length) {
                setDisplayedOverallSummary((prev) => prev + fullText.charAt(i));
                i++;
            } else {
                clearInterval(typingInterval);
                console.log("Overall summary typing animation complete.");
            }
        }, TYPING_SPEED_MS);

        return () => clearInterval(typingInterval);
    };

    const animateRecommendations = (foodItems, onComplete) => {
        console.log("Starting recommendations typing animation...");
        let itemIndex = 0;
        let charIndex = 0;
        let currentTimeout;

        const initialDisplayedRecs = {};
        foodItems.forEach(item => {
            if (!item.id) {
                item.id = item.foodItem.replace(/\s/g, '_') + '_' + Math.random().toString(36).substr(2, 9);
            }
            initialDisplayedRecs[item.id] = '';
        });
        setDisplayedRecommendations(initialDisplayedRecs);

        const typeNextChar = () => {
            if (itemIndex < foodItems.length) {
                const currentItem = foodItems[itemIndex];
                const fullRecommendation = currentItem.recommendation;

                if (charIndex < fullRecommendation.length) {
                    setDisplayedRecommendations((prev) => ({
                        ...prev,
                        [currentItem.id]: (prev[currentItem.id] || '') + fullRecommendation.charAt(charIndex),
                    }));
                    charIndex++;
                    currentTimeout = setTimeout(typeNextChar, TYPING_SPEED_MS);
                } else {
                    console.log(`Recommendation for ${currentItem.foodItem} complete.`);
                    itemIndex++;
                    charIndex = 0;
                    currentTimeout = setTimeout(typeNextChar, TYPING_SPEED_MS);
                }
            } else {
                console.log("All recommendations typing animation complete.");
                if (onComplete) {
                    onComplete();
                }
            }
        };

        typeNextChar();
        return () => clearTimeout(currentTimeout);
    };

    useEffect(() => {
        if (analysisResult) {
            if (analysisResult.foodItems && analysisResult.foodItems.length > 0) {
                animateRecommendations(analysisResult.foodItems, () => {
                    if (analysisResult.overallSummaryForDiabetics) {
                        animateOverallSummary(analysisResult.overallSummaryForDiabetics);
                    }
                });
            } else {
                if (analysisResult.overallSummaryForDiabetics) {
                    animateOverallSummary(analysisResult.overallSummaryForDiabetics);
                }
            }
        }
    }, [analysisResult]);


    const analyzeImage = async () => {
        if (!selectedImage) {
            showCustomModal("Please select an image first.");
            return;
        }

        setLoadingAnalysis(true);
        setAnalysisResult(null);
        setDisplayedOverallSummary('');
        setDisplayedRecommendations({});
        setError(null);

        try {
            const reader = new FileReader();
            reader.readAsDataURL(selectedImage);
            reader.onloadend = async () => {
                const base64ImageData = reader.result.split(',')[1];

                const prompt = `Analyze the food item(s) in this image. Identify the main food items and all other recognizable elements. For each identified food item, provide its common name, a common Indian name (if applicable, otherwise leave empty), an estimated amount of carbohydrates (in grams), sugars (in grams), and calories (in kcal). Also, provide a brief assessment of its general suitability for a diabetic patient, including any portion control or alternatives. For non-food items, simply list them.

Provide the response as a JSON object with two main fields: "foodItems" (an array of food item objects) and "otherItems" (an array of strings for non-food items). Also include an "overallSummaryForDiabetics" (string) field.

Each food item object should have the following properties:
- \`foodItem\`: (string) The common name of the food item.
- \`indianName\`: (string) The common Indian name for the food item, if applicable. Otherwise, null or empty string.
- \`carbohydrates_g\`: (number) Estimated carbohydrates in grams.
- \`sugars_g\`: (number) Estimated sugars in grams.
- \`calories_kcal\`: (number) Estimated calories in kcal.
- \`diabeticSuitability\`: (string) A brief assessment of its suitability for diabetics (e.g., "Good choice", "Moderate, with portion control", "Avoid or limit").
- \`recommendation\`: (string) Specific recommendations for diabetic patients regarding this food item (e.g., portion size, alternatives).

Example JSON structure:
\`\`\`json
{
  "foodItems": [
    {
      "foodItem": "Apple",
      "indianName": "Seb",
      "carbohydrates_g": 25,
      "sugars_g": 19,
      "calories_kcal": 95,
      "diabeticSuitability": "Good choice",
      "recommendation": "One medium apple is generally fine, but monitor blood sugar."
    },
    {
      "foodItem": "White Bread",
      "indianName": "Safed Double Roti",
      "carbohydrates_g": 15,
      "sugars_g": 1,
      "calories_kcal": 80,
      "diabeticSuitability": "Limit or avoid",
      "recommendation": "Opt for whole-grain bread instead."
    }
  ],
  "otherItems": ["Plate", "Fork", "Tablecloth"],
  "overallSummaryForDiabetics": "Based on the items, focus on whole foods and be mindful of carbohydrate intake. Consult a dietitian for personalized advice."
}
\`\`\`
`;
                let chatHistory = [];
                chatHistory.push({ role: "user", parts: [{ text: prompt }] });
                const payload = {
                    contents: [
                        {
                            role: "user",
                            parts: [
                                { text: prompt },
                                {
                                    inlineData: {
                                        mimeType: selectedImage.type,
                                        data: base64ImageData
                                    }
                                }
                            ]
                        }
                    ],
                    generationConfig: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: "OBJECT",
                            properties: {
                                "foodItems": {
                                    "type": "ARRAY",
                                    "items": {
                                        "type": "OBJECT",
                                        "properties": {
                                            "foodItem": { "type": "STRING" },
                                            "indianName": { "type": "STRING" },
                                            "carbohydrates_g": { "type": "NUMBER" },
                                            "sugars_g": { "type": "NUMBER" },
                                            "calories_kcal": { "type": "NUMBER" },
                                            "diabeticSuitability": { "type": "STRING" },
                                            "recommendation": { "type": "STRING" }
                                        },
                                        "propertyOrdering": ["foodItem", "indianName", "carbohydrates_g", "sugars_g", "calories_kcal", "diabeticSuitability", "recommendation"]
                                    }
                                },
                                "otherItems": {
                                    "type": "ARRAY",
                                    "items": { "type": "STRING" }
                                },
                                "overallSummaryForDiabetics": { "type": "STRING" }
                            },
                            "propertyOrdering": ["foodItems", "otherItems", "overallSummaryForDiabetics"]
                        }
                    }
                };
                require('dotenv').config();
                const FetchK = process.env.API_KEY;
                const FetchU = `${process.env.API_URL}?key=${FetchK}`;
                

                let response;
                try {
                    response = await fetch(FetchU, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                } catch (networkError) {
                    console.error("Network error during API call:", networkError);
                    setError("Network error: Could not connect to the analysis service. Please check your internet connection.");
                    setLoadingAnalysis(false);
                    return;
                }

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error("API error response:", response.status, errorText);
                    if (response.status === 401) {
                        setError("Authentication failed (401). Please ensure your API key is correctly configured in the environment.");
                    } else {
                        setError(`Analysis service returned an error: ${response.status} - ${errorText.substring(0, 100)}...`);
                    }
                    setLoadingAnalysis(false);
                    return;
                }

                const contentLength = response.headers.get('content-length');
                const contentType = response.headers.get('content-type');

                if (contentLength === '0' || (contentType && !contentType.includes('application/json'))) {
                    setError("Received an empty or non-JSON response from the AI. This might indicate an issue with the prompt or model.");
                    setLoadingAnalysis(false);
                    return;
                }

                let result;
                try {
                    result = await response.json();
                } catch (jsonError) {
                    console.error("Error parsing JSON response from API:", jsonError);
                    setError("Failed to parse the analysis result. The response from the service was not valid JSON or was incomplete.");
                    setLoadingAnalysis(false);
                    return;
                }
                
                if (result.candidates && result.candidates.length > 0 &&
                    result.candidates[0].content && result.candidates[0].content.parts &&
                    result.candidates[0].content.parts.length > 0) {
                    const jsonString = result.candidates[0].content.parts[0].text;
                    if (!jsonString || jsonString.trim() === '') {
                        setError("Received empty or invalid response from AI. Please try again.");
                        setAnalysisResult(null);
                        setLoadingAnalysis(false);
                    } else {
                        try {
                            const parsedJson = JSON.parse(jsonString);
                            const foodItemsWithIds = parsedJson.foodItems ? parsedJson.foodItems.map(item => ({
                                ...item,
                                id: item.foodItem.replace(/\s/g, '_') + '_' + Math.random().toString(36).substr(2, 9)
                            })) : [];
                            setAnalysisResult({ ...parsedJson, foodItems: foodItemsWithIds });
                            setLoadingAnalysis(false);

                            console.log("Analysis result set, animation should start soon.");

                            const analysisTitle = parsedJson.foodItems && parsedJson.foodItems.length > 0
                                ? parsedJson.foodItems[0].foodItem
                                : "Food Analysis";

                            if (db && userId) {
                                const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
                                const imageAnalysisCollectionRef = collection(db, `artifacts/${appId}/users/${userId}/imageAnalysisResults`);
                                await addDoc(imageAnalysisCollectionRef, {
                                    timestamp: new Date().toISOString(),
                                    title: analysisTitle,
                                    ...parsedJson
                                });
                                console.log("Image analysis result saved to Firestore.");
                            }

                        } catch (parseError) {
                            console.error("Error parsing LLM response JSON:", parseError);
                            setError("Failed to parse analysis result. The AI response was malformed. Please try again.");
                            setLoadingAnalysis(false);
                        }
                    }
                } else {
                    setError("No analysis result found from AI. Please try a different image or prompt.");
                    setLoadingAnalysis(false);
                }
            };
        } catch (err) {
            console.error("Error during image analysis (overall catch):", err);
            setError("An unexpected error occurred during analysis. Please check your network and try again.");
            setLoadingAnalysis(false);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Analyze Food Image for Diabetics</h2>

            <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex flex-col items-center space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                        <label htmlFor="imageUploadGallery" className="cursor-pointer bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-md shadow-md transition duration-300 flex items-center justify-center flex-grow">
                            <Camera className="w-5 h-5 mr-2" /> Upload Image
                            <input
                                type="file"
                                id="imageUploadGallery"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="hidden"
                            />
                        </label>
                    </div>
                    
                    {imagePreview && (
                        <div className="mt-4 w-full max-w-sm border border-gray-300 rounded-lg overflow-hidden shadow-sm">
                            <img src={imagePreview} alt="Food Preview" className="w-full h-auto object-cover" />
                        </div>
                    )}
                    <button
                        onClick={analyzeImage}
                        disabled={!selectedImage || loadingAnalysis}
                        className={`w-full max-w-sm py-3 px-6 rounded-md shadow-md transition duration-300 flex items-center justify-center
                            ${!selectedImage || loadingAnalysis ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 text-white font-bold'}`}
                    >
                        {loadingAnalysis ? 'Analyzing...' : 'Analyze Image'}
                    </button>
                </div>
            </div>

            {loadingAnalysis && (
                <div className="flex items-center justify-center p-8 bg-blue-50 rounded-xl shadow-md">
                    <Loader2 className="animate-spin text-blue-500 w-8 h-8" />
                    <p className="ml-3 text-lg text-blue-700">Analyzing image, please wait...</p>
                </div>
            )}

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md relative" role="alert">
                    <strong className="font-bold">Error!</strong>
                    <span className="block sm:inline"> {error}</span>
                </div>
            )}

            {analysisResult && (
                <div className="bg-white p-6 rounded-xl shadow-md space-y-4">
                    <h3 className="text-2xl font-semibold text-gray-800 mb-4">Analysis Result</h3>
                    {analysisResult.foodItems && analysisResult.foodItems.length > 0 ? (
                        <>
                            <h4 className="text-lg font-semibold text-gray-800">Identified Food Items:</h4>
                            <ul className="space-y-3 pl-4">
                                {analysisResult.foodItems.map((item) => (
                                    <li key={item.id} className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                        <p className="text-base font-bold text-blue-800">
                                            {item.foodItem} {item.indianName && `(${item.indianName})`}
                                        </p>
                                        <ul className="list-disc list-inside text-sm text-gray-700 ml-4 mt-1 space-y-0.5">
                                            <li>Carbohydrates: <span className="font-semibold">{item.carbohydrates_g}g</span></li>
                                            <li>Sugars: <span className="font-semibold">{item.sugars_g}g</span></li>
                                            <li>Calories: <span className="font-semibold">{item.calories_kcal} kcal</span></li>
                                            <li>Diabetic Suitability: <span className="font-semibold">{item.diabeticSuitability}</span></li>
                                            <li>Recommendation: <span className="italic">{displayedRecommendations[item.id] || ''}</span></li>
                                        </ul>
                                    </li>
                                ))}
                            </ul>
                        </>
                    ) : (
                        <p className="text-gray-500">No specific food items identified or detailed nutritional data available.</p>
                    )}
                    {analysisResult.otherItems && analysisResult.otherItems.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                            <h4 className="text-lg font-semibold text-gray-800">Other Items Present:</h4>
                            <p className="text-gray-700 mt-2">{analysisResult.otherItems.join(', ')}</p>
                        </div>
                    )}
                    {displayedOverallSummary && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                            <h4 className="text-lg font-semibold text-gray-800">Overall Summary for Diabetics:</h4>
                            <p className="text-gray-700 mt-2">{displayedOverallSummary}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// New Image Analysis History Component
const ImageAnalysisHistory = ({ showCustomModal }) => {
    const { db, userId } = useContext(AppContext);
    const [analysisHistory, setAnalysisHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedCard, setExpandedCard] = useState(null);

    useEffect(() => {
        if (!db || !userId) return;

        setLoading(true);
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        const imageAnalysisCollectionRef = collection(db, `artifacts/${appId}/users/${userId}/imageAnalysisResults`);
        const q = query(imageAnalysisCollectionRef, orderBy('timestamp', 'desc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const history = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setAnalysisHistory(history);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching image analysis history:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [db, userId]);

    const handleDelete = (id) => {
        showCustomModal("Are you sure you want to delete this image analysis entry?", async () => {
            try {
                const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
                const imageAnalysisCollectionRef = collection(db, `artifacts/${appId}/users/${userId}/imageAnalysisResults`);
                await deleteDoc(doc(imageAnalysisCollectionRef, id));
                showCustomModal("Image analysis entry deleted successfully!");
            } catch (error) {
                console.error("Error deleting image analysis entry:", error);
                showCustomModal("Failed to delete image analysis entry. Please try again.");
            }
        });
    };

    const toggleExpand = (id) => {
        setExpandedCard(expandedCard === id ? null : id);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="animate-spin text-blue-500 w-8 h-8" />
                <p className="ml-2 text-gray-600">Loading image analysis history...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Image Analysis History</h2>

            <div className="space-y-4">
                {analysisHistory.length === 0 ? (
                    <div className="bg-white p-6 rounded-xl shadow-md text-center py-8">
                        <Camera className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                        <p className="text-gray-600 text-lg">No image analysis entries yet.</p>
                        <p className="text-gray-500 mt-2">Go to "Analyze Food" to get started!</p>
                    </div>
                ) : (
                    analysisHistory.map((entry) => {
                        const totalCarbs = entry.foodItems ? entry.foodItems.reduce((sum, item) => sum + (item.carbohydrates_g || 0), 0).toFixed(1) : 'N/A';
                        const totalSugars = entry.foodItems ? entry.foodItems.reduce((sum, item) => sum + (item.sugars_g || 0), 0).toFixed(1) : 'N/A';
                        const totalCalories = entry.foodItems ? entry.foodItems.reduce((sum, item) => sum + (item.calories_kcal || 0), 0).toFixed(0) : 'N/A';

                        return (
                            <div key={entry.id} className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-2xl font-bold text-blue-800 mb-1">{entry.title || "Food Analysis"}</h3>
                                        <p className="text-sm text-gray-500 mb-1">Analyzed on: {new Date(entry.timestamp).toLocaleString()}</p>
                                        <p className="text-lg font-semibold text-gray-900 mt-1">Overall Summary:</p>
                                        <p className="text-gray-700 italic mt-1">{entry.overallSummaryForDiabetics || 'N/A'}</p>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(entry.id)}
                                        className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors flex-shrink-0"
                                        title="Delete this analysis"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                                    <div className="flex items-center space-x-2 text-gray-700">
                                        <Utensils className="w-5 h-5 text-orange-500" />
                                        <span className="font-medium">Carbs:</span> <span className="font-semibold">{totalCarbs}g</span>
                                    </div>
                                    <div className="flex items-center space-x-2 text-gray-700">
                                        <Candy className="w-5 h-5 text-pink-500" />
                                        <span className="font-medium">Sugars:</span> <span className="font-semibold">{totalSugars}g</span>
                                    </div>
                                    <div className="flex items-center space-x-2 text-gray-700">
                                        <Flame className="w-5 h-5 text-red-500" />
                                        <span className="font-medium">Calories:</span> <span className="font-semibold">{totalCalories} kcal</span>
                                    </div>
                                </div>

                                <button
                                    onClick={() => toggleExpand(entry.id)}
                                    className="w-full flex items-center justify-center py-2 px-4 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-sm font-medium"
                                >
                                    {expandedCard === entry.id ? (
                                        <>Hide Details <ChevronUp className="w-4 h-4 ml-2" /></>
                                    ) : (
                                        <>Show Details <ChevronDown className="w-4 h-4 ml-2" /></>
                                    )}
                                </button>

                                {expandedCard === entry.id && (
                                    <div className="mt-4 pt-4 border-t border-gray-200">
                                        {entry.foodItems && entry.foodItems.length > 0 && (
                                            <>
                                                <p className="font-semibold text-gray-800 mb-3">Identified Food Items:</p>
                                                <ul className="space-y-3">
                                                    {entry.foodItems.map((item, index) => (
                                                        <li key={index} className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                                            <p className="text-base font-bold text-blue-800">
                                                                {item.foodItem} {item.indianName && `(${item.indianName})`}
                                                            </p>
                                                            <ul className="list-disc list-inside text-sm text-gray-700 ml-4 mt-1 space-y-0.5">
                                                                <li>Carbs: <span className="font-semibold">{item.carbohydrates_g}g</span></li>
                                                                <li>Sugars: <span className="font-semibold">{item.sugars_g}g</span></li>
                                                                <li>Calories: <span className="font-semibold">{item.calories_kcal} kcal</span></li>
                                                                <li>Suitability: <span className="font-semibold">{item.diabeticSuitability}</span></li>
                                                                <li>Recommendation: <span className="italic">{item.recommendation}</span></li>
                                                            </ul>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </>
                                        )}
                                        {entry.otherItems && entry.otherItems.length > 0 && (
                                            <div className="mt-4">
                                                <p className="font-semibold text-gray-800">Other Items Present:</p>
                                                <p className="text-gray-700 mt-2">{entry.otherItems.join(', ')}</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default App;
