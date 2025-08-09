# Step 1: Import necessary libraries
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.neighbors import NearestNeighbors
import pickle

# Step 2: Load and preprocess the dataset
data = pd.read_csv('food_data.csv')  # Your CSV file with columns: 'Food', 'Calories (kcal)', 'Sugar (g)'
data.dropna(inplace=True)  # Remove missing values

# Step 3: Vectorize the food names
vectorizer = TfidfVectorizer()
x = vectorizer.fit_transform(data['Name'])

# Step 4: Train Nearest Neighbors model
model = NearestNeighbors(n_neighbors=1, metric='cosine')
model.fit(x)

# Step 5: Save model and vectorizer
with open('food_model.pkl', 'wb') as f:
    pickle.dump(model, f)
with open('vectorizer.pkl', 'wb') as f:
    pickle.dump(vectorizer, f)

# Step 6: Function to predict Calories and Sugar
def predict_nutrition(food_name):
    with open('food_model.pkl', 'rb') as f:
        model = pickle.load(f)
    with open('vectorizer.pkl', 'rb') as f:
        vectorizer = pickle.load(f)

    food_vector = vectorizer.transform([food_name])
    distance, index = model.kneighbors(food_vector)
    index = index[0][0]
    result = data.iloc[index]
    return {
        'Food': result['Name'],
        'Calories (kcal)': result['Calories (kcal)'],
        'Sugar (g)': result['Sugar (g)']
    }

# Step 7: Simple user input interface
if __name__ == '__main__':
    while True:
        user_input = input("Enter food name (or 'exit' to quit): ")
        if user_input.lower() == 'exit':
            break
        result = predict_nutrition(user_input)
        print("\nPrediction:")
        print(f"Food: {result['Food']}")
        print(f"Calories (kcal): {result['Calories (kcal)']}")
        print(f"Sugar (g): {result['Sugar (g)']}")
        print("-------------------------------")
