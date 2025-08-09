# Step 1: Streamlit Page Config (MUST BE FIRST)
import streamlit as st
st.set_page_config(page_title="Futuristic Food Nutrition Finder", layout="centered", page_icon="🥗")

# Step 2: Import other libraries
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.neighbors import NearestNeighbors
import re

# Step 3: Load and preprocess the dataset
@st.cache_data
def load_data():
    data = pd.read_csv('food_data.csv')  # CSV file with columns: 'Name', 'Calories (kcal)', 'Sugar (g)'
    data.dropna(inplace=True)
    # Rename columns for better display
    data.rename(columns={'Calories (kcal)': 'Calories', 'Sugar (g)': 'Sugar'}, inplace=True)
    return data

data = load_data()

# Step 4: Vectorize the food names
@st.cache_resource
def load_model_and_vectorizer():
    vectorizer = TfidfVectorizer()
    x = vectorizer.fit_transform(data['Name'])
    model = NearestNeighbors(n_neighbors=1, metric='cosine')
    model.fit(x)
    return model, vectorizer

model, vectorizer = load_model_and_vectorizer()

# Step 5: Predict function for single food
def predict_nutrition_single(food_name):
    food_vector = vectorizer.transform([food_name])
    distance, index = model.kneighbors(food_vector)
    index = index[0][0]
    result = data.iloc[index]
    return {
        'Food': result['Name'],
        'Calories': f"{result['Calories']} kcal",
        'Sugar': f"{result['Sugar']} g"
    }

# Step 6: Predict function for multiple ingredients
def predict_nutrition_ingredients(ingredients_string):
    total_nutrition = {'Calories': 0, 'Sugar': 0}
    found_ingredients = []
    
    ingredients_list = [ingredient.strip() for ingredient in ingredients_string.split(',')]
    
    for ingredient in ingredients_list:
        if ingredient:
            food_vector = vectorizer.transform([ingredient])
            distance, index = model.kneighbors(food_vector)
            index = index[0][0]
            result = data.iloc[index]
            
            found_ingredients.append(result['Name'])
            total_nutrition['Calories'] += result['Calories']
            total_nutrition['Sugar'] += result['Sugar']

    return {
        'Ingredients': found_ingredients,
        'Total Calories': f"{total_nutrition['Calories']:.2f} kcal",
        'Total Sugar': f"{total_nutrition['Sugar']:.2f} g"
    }

# Step 7: Streamlit UI Styling with more visual enhancements
st.markdown("""
    <style>
    .main {
        background-color: #f0f2f6; /* Light gray background */
        font-family: 'Segoe UI', sans-serif;
    }
    h1 {
        color: #e65100; /* Deep orange color for the main title */
        text-align: center;
        text-shadow: 2px 2px 4px #cccccc; /* Subtle text shadow */
    }
    h2 {
        color: #ff9800; /* A lighter orange for subheadings */
    }
    .stTextInput>div>div>input {
        border: 2px solid #ff9800;
        background-color: #fff3e0; /* Off-white with a hint of orange */
        color: #333333;
        border-radius: 15px;
        padding: 12px;
        font-size: 18px;
        transition: all 0.3s ease-in-out;
    }
    .stTextInput>div>div>input:focus {
        border-color: #e65100;
        box-shadow: 0 0 8px rgba(230, 81, 0, 0.5);
    }
    .result-container {
        background-color: #ffffff;
        border-radius: 15px;
        padding: 20px;
        box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        margin-top: 20px;
    }
    .stButton>button {
        background-color: #ff9800;
        color: white;
        border-radius: 10px;
        padding: 10px 20px;
        font-size: 16px;
        transition: all 0.3s ease-in-out;
    }
    .stButton>button:hover {
        background-color: #e65100;
        border-color: #e65100;
    }
    </style>
""", unsafe_allow_html=True)


# Step 8: Main UI with tabs for different functionalities
st.title("🥗 Futuristic Food Nutrition Finder")
st.subheader("🔍 Get Calories & Sugar Info by Just Typing a Food Name")

# Using tabs for better organization
tab1, tab2 = st.tabs(["Single Food Search", "Ingredient-based Search"])

with tab1:
    st.markdown("## 🔍 Find Nutrition for a Single Food Item")
    user_input_single = st.text_input("Enter a food name (e.g., 'apple', 'chicken breast')")
    
    if st.button("Search Food"):
        if user_input_single:
            result = predict_nutrition_single(user_input_single)
            st.success("✅ Food found!")
            st.markdown("<div class='result-container'>", unsafe_allow_html=True)
            st.markdown(f"### 🍏 Food: `{result['Food']}`")
            st.markdown(f"**🔥 Calories:** `{result['Calories']}`")
            st.markdown(f"**🍬 Sugar:** `{result['Sugar']}`")
            st.markdown("</div>", unsafe_allow_html=True)
        else:
            st.warning("Please enter a food name to search.")

with tab2:
    st.markdown("## 🍽️ Find Total Nutrition for a Dish's Ingredients")
    user_input_ingredients = st.text_area(
        "Enter a list of ingredients, separated by commas (e.g., 'apple, bread, milk')"
    )
    
    if st.button("Calculate Nutrition"):
        if user_input_ingredients:
            result = predict_nutrition_ingredients(user_input_ingredients)
            st.success("✅ Nutrition calculated!")
            st.markdown("<div class='result-container'>", unsafe_allow_html=True)
            st.markdown(f"### 📝 Ingredients Found: `{', '.join(result['Ingredients'])}`")
            st.markdown("---")
            st.markdown("### 📊 Total Nutritional Information")
            st.markdown(f"**🔥 Total Calories:** `{result['Total Calories']}`")
            st.markdown(f"**🍬 Total Sugar:** `{result['Total Sugar']}`")
            st.markdown("</div>", unsafe_allow_html=True)
        else:
            st.warning("Please enter ingredients to calculate.")