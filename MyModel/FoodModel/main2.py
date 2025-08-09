# Step 1: Streamlit Page Config (MUST BE FIRST)
import streamlit as st
st.set_page_config(page_title="Futuristic Food Nutrition Finder", layout="centered")

# Step 2: Import other libraries
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.neighbors import NearestNeighbors
import pickle

# Step 3: Load and preprocess the dataset
@st.cache_data
def load_data():
    data = pd.read_csv('food_data.csv')  # CSV file with columns: 'Food', 'Calories (kcal)', 'Sugar (g)'
    data.dropna(inplace=True)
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

# Step 5: Predict function
def predict_nutrition(food_name):
    food_vector = vectorizer.transform([food_name])
    distance, index = model.kneighbors(food_vector)
    index = index[0][0]
    result = data.iloc[index]
    return {
        'Food': result['Name'],
        'Calories (kcal)': result['Calories (kcal)'],
        'Sugar (g)': result['Sugar (g)']
    }

# Step 6: Streamlit UI Styling
st.markdown("""
    <style>
    .main2 {
        background-image: "backcover.jpg";
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        color: #ffffff;
        font-family: 'Segoe UI', sans-serif;
    }
    h1 {
        color: #fbc531;
        text-align: center;
    }
    .stTextInput>div>div>input {
        border:black;
        background-color: BDE8F0;
        color: red;
        border-radius: 10px;
        padding: 10px;
        font-size: 16px;
    }
    </style>
""", unsafe_allow_html=True)

# Step 7: Main UI
st.title("🥗 Futuristic Food Nutrition Finder")
st.subheader("🔍 Get Calories & Sugar Info by Just Typing a Food Name")

user_input = st.text_input("Enter food name")

if user_input:
    result = predict_nutrition(user_input)
    st.success("✅ Food found!")
    st.markdown(f"### 🍎 Food: `{result['Food']}`")
    st.markdown(f"### 🔥 Calories: `{result['Calories (kcal)']} kcal`")
    st.markdown(f"### 🍬 Sugar: `{result['Sugar (g)']} g`")
