import streamlit as st
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Load Data
@st.cache_data
def load_data():
    df = pd.read_csv("india_cities_foods_1000.csv")
    return df

# Train Model
@st.cache_resource
def train_model(df):
    df['Combined'] = df['PopularFoods'] + " " + df['FamousRestaurants']
    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(df['Combined'])
    similarity_matrix = cosine_similarity(tfidf_matrix)
    return similarity_matrix

# Get similar cities
def get_similar_cities(city, df, similarity_matrix, top_n=3):
    if city not in df['City'].values:
        return []
    idx = df[df['City'] == city].index[0]
    sim_scores = list(enumerate(similarity_matrix[idx]))
    sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)[1:top_n+1]
    return df.iloc[[i[0] for i in sim_scores]][['City', 'State', 'PopularFoods', 'FamousRestaurants']]

# Main App
st.set_page_config(page_title="City Food Finder", layout="wide")
st.title("🍽️ City Food & Restaurant Recommendation App")

df = load_data()
similarity_matrix = train_model(df)

tab1, tab2, tab3 = st.tabs(["🔍 Search by City", "📍 Search by State", "✨ Find Similar Cities"])

# Search by City
with tab1:
    city_name = st.text_input("Enter City Name:")
    if city_name:
        city_data = df[df['City'].str.lower() == city_name.lower()]
        if not city_data.empty:
            st.subheader(f"Popular Foods in {city_name}:")
            st.write(city_data.iloc[0]['PopularFoods'])
            st.subheader(f"Famous Restaurants in {city_name}:")
            st.write(city_data.iloc[0]['FamousRestaurants'])
        else:
            st.error("City not found in database.")

# Search by State
with tab2:
    state_name = st.text_input("Enter State Name:")
    if state_name:
        state_data = df[df['State'].str.lower() == state_name.lower()]
        if not state_data.empty:
            for i, row in state_data.iterrows():
                st.markdown(f"### {row['City']} ({row['State']})")
                st.write(f"**Popular Foods:** {row['PopularFoods']}")
                st.write(f"**Famous Restaurants:** {row['FamousRestaurants']}")
                st.write("---")
        else:
            st.error("State not found in database.")

# Similar Cities
with tab3:
    selected_city = st.selectbox("Select a City to Find Similar Ones", df['City'].unique())
    if selected_city:
        results = get_similar_cities(selected_city, df, similarity_matrix)
        if not results.empty:
            st.subheader(f"Cities similar to {selected_city}:")
            st.dataframe(results)
